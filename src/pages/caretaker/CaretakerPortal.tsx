import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'sonner';
import { 
  Droplets, 
  Wrench, 
  Home, 
  Camera, 
  Calculator, 
  Clock,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { Spinner } from '../../components/ui/spinner';
import { Empty, EmptyTitle } from '../../components/ui/empty';
import { cn } from '@/lib/utils';

const WaterReading = () => {
  const { user } = useAuth();
  const [units, setUnits] = useState<any[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<string>('');
  const [previousReading, setPreviousReading] = useState<any>(null);
  const [currentValue, setCurrentValue] = useState('');
  const [readingDate, setReadingDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [rate, setRate] = useState<any>(null);

  useEffect(() => {
    fetchAssignedUnits();
  }, []);

  const fetchAssignedUnits = async () => {
    const { data } = await supabase
      .from('property_staff')
      .select('properties(id, name, units(id, unit_number))')
      .eq('user_id', user?.id)
      .eq('is_active', true);
    
    const allUnits = data?.flatMap((d: any) => d.properties.units) || [];
    setUnits(allUnits);
  };

  const handleUnitSelect = async (unitId: string) => {
    setSelectedUnit(unitId);
    setLoading(true);
    
    // Fetch latest reading
    const { data: latest } = await supabase
      .from('water_readings')
      .select('*')
      .eq('unit_id', unitId)
      .order('reading_date', { ascending: false })
      .limit(1)
      .single();
    
    setPreviousReading(latest || { reading_value: 0, reading_date: 'N/A' });

    // Fetch rate
    const { data: staffData } = await supabase
      .from('property_staff')
      .select('property_id')
      .eq('user_id', user?.id)
      .single();
    
    if (staffData) {
      const { data: rateData } = await supabase
        .from('water_rates')
        .select('*')
        .eq('property_id', staffData.property_id)
        .order('effective_date', { ascending: false })
        .limit(1)
        .single();
      setRate(rateData);
    }
    setLoading(false);
  };

  const consumed = currentValue ? parseFloat(currentValue) - (previousReading?.reading_value || 0) : 0;
  const billAmount = rate ? (consumed * rate.rate_per_unit) + rate.standing_charge : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (consumed < 0) {
      toast.error(`Reading cannot be lower than ${previousReading?.reading_value} m³`);
      return;
    }
    if (!file) {
      toast.error('Photo of meter is required');
      return;
    }

    setLoading(true);
    try {
      // 1. Upload photo
      const fileExt = file.name.split('.').pop();
      const fileName = `${selectedUnit}_${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('water-readings')
        .upload(fileName, file);
      
      if (uploadError) throw uploadError;

      // 2. Insert reading
      const { error: insertError } = await supabase.from('water_readings').insert({
        unit_id: selectedUnit,
        reading_value: parseFloat(currentValue),
        reading_date: readingDate,
        photo_path: uploadData.path,
        entered_by: user?.id,
        notes
      });

      if (insertError) throw insertError;

      toast.success('Reading saved. Bill will be generated automatically.');
      setCurrentValue('');
      setFile(null);
      setNotes('');
      handleUnitSelect(selectedUnit); // Refresh prev reading
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 bg-[#c9a84c]/10 rounded-[1.5rem] flex items-center justify-center text-[#c9a84c]">
          <Droplets className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-serif">Water Reading</h1>
          <p className="text-black/50">Submit monthly meter data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label>Select Unit</Label>
                <Select value={selectedUnit} onValueChange={handleUnitSelect}>
                  <SelectTrigger className="h-12 rounded-xl border-black/5 bg-[#f7f5f0]/50">
                    <SelectValue placeholder="Which unit are you reading?" />
                  </SelectTrigger>
                  <SelectContent>
                    {units.map(u => <SelectItem key={u.id} value={u.id}>Unit {u.unit_number}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {selectedUnit && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <Label>Previous Reading (m³)</Label>
                    <Input value={previousReading?.reading_value || 0} readOnly className="h-12 rounded-xl bg-[#f7f5f0] border-none text-black/40" />
                  </div>
                  <div className="space-y-2">
                    <Label>Current Reading (m³)</Label>
                    <Input 
                      type="number" 
                      step="0.01"
                      value={currentValue} 
                      onChange={e => setCurrentValue(e.target.value)} 
                      required 
                      className="h-12 rounded-xl border-black/5 focus:border-[#c9a84c]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Reading Date</Label>
                    <Input type="date" value={readingDate} onChange={e => setReadingDate(e.target.value)} required className="h-12 rounded-xl border-black/5" />
                  </div>
                  <div className="space-y-2">
                    <Label>Meter Photo</Label>
                    <div className="relative h-12">
                      <Input 
                        type="file" 
                        accept="image/*" 
                        onChange={e => setFile(e.target.files?.[0] || null)}
                        required 
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                      />
                      <div className="absolute inset-0 border border-dashed border-black/10 rounded-xl flex items-center justify-center gap-2 text-sm text-black/40 bg-[#f7f5f0]/30">
                        <Camera className="h-4 w-4" /> {file ? file.name : 'Upload photo'}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Notes (Optional)</Label>
                    <Textarea value={notes} onChange={e => setNotes(e.target.value)} className="rounded-xl border-black/5" />
                  </div>
                </div>
              )}

              <Button 
                disabled={loading || !selectedUnit} 
                className="w-full bg-[#1a1a18] text-white rounded-2xl h-14 text-lg shadow-xl shadow-black/10 transition-all hover:translate-y-[-2px]"
              >
                {loading ? <Loader2 className="animate-spin" /> : 'Submit Reading'}
                {!loading && <ArrowRight className="ml-2 h-5 w-5" />}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-white rounded-[2rem] p-6 text-center">
            <Calculator className="h-10 w-10 text-[#c9a84c] mx-auto mb-4" />
            <h3 className="text-xl font-serif">Live Calculation</h3>
            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-black/40">Consumed</span>
                <span className="font-semibold">{consumed.toFixed(2)} m³</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-black/40">Rate/Unit</span>
                <span className="font-semibold">KES {rate?.rate_per_unit || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-black/40">Standing Charge</span>
                <span className="font-semibold">KES {rate?.standing_charge || 0}</span>
              </div>
              <div className="pt-4 border-t border-black/5 flex justify-between">
                <span className="font-serif">Total Bill</span>
                <span className="font-serif text-[#c9a84c] text-xl">KES {billAmount.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          <Card className="border-none shadow-xl bg-white rounded-[2rem] p-6">
            <h3 className="font-serif text-lg mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-black/40" /> Previous Reading
            </h3>
            <div className="space-y-2">
              <p className="text-3xl font-serif">{previousReading?.reading_value || 0} <span className="text-sm font-sans text-black/40">m³</span></p>
              <p className="text-xs text-black/40 uppercase tracking-widest font-bold">Recorded {previousReading?.reading_date || 'N/A'}</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const MaintenancePage = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    const { data } = await supabase
      .from('maintenance_requests')
      .select('*, units(unit_number)')
      .eq('assigned_to', user?.id)
      .order('created_at', { ascending: false });
    setRequests(data || []);
    setLoading(false);
  };

  const updateStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'pending' ? 'in_progress' : 'resolved';
    const { error } = await supabase
      .from('maintenance_requests')
      .update({ 
        status: nextStatus,
        resolved_at: nextStatus === 'resolved' ? new Date().toISOString() : null
      })
      .eq('id', id);
    
    if (error) toast.error('Failed to update');
    else { toast.success(`Status updated to ${nextStatus.replace('_', ' ')}`); fetchRequests(); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-serif">Assigned Tasks</h1>
        <p className="text-black/50">Manage maintenance requests assigned to you</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {requests.length > 0 ? requests.map(r => (
          <Card key={r.id} className="border-none shadow-xl bg-white rounded-[2.5rem] overflow-hidden">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <Badge className="bg-purple-100 text-purple-700 uppercase text-[10px] mb-2">{r.category}</Badge>
                  <h3 className="text-2xl font-serif">{r.title}</h3>
                  <p className="text-sm text-black/40">Unit {r.units?.unit_number}</p>
                </div>
                <Badge className={cn("text-[10px]", r.priority === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700')}>
                  {r.priority.toUpperCase()}
                </Badge>
              </div>
              <p className="text-black/60 text-sm leading-relaxed mb-8">{r.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-black/5">
                <div className="flex items-center gap-2">
                  <div className={cn("h-2 w-2 rounded-full", r.status === 'resolved' ? 'bg-green-500' : 'bg-amber-500')} />
                  <span className="text-xs font-bold uppercase tracking-widest text-black/40">{r.status.replace('_', ' ')}</span>
                </div>
                {r.status !== 'resolved' && (
                  <Button onClick={() => updateStatus(r.id, r.status)} variant="outline" className="rounded-xl h-10 border-black/10">
                    {r.status === 'pending' ? 'Start Task' : 'Mark Resolved'}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )) : (
          <Empty className="border-none">
            <EmptyTitle className="text-black/40 font-body text-sm">No maintenance tasks assigned yet</EmptyTitle>
          </Empty>
        )}
      </div>
    </div>
  );
};

const UnitsPage = () => {
  const { user } = useAuth();
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUnits = async () => {
      const { data } = await supabase
        .from('property_staff')
        .select('properties(units(unit_number, status))')
        .eq('user_id', user?.id)
        .eq('is_active', true);
      
      const allUnits = data?.flatMap((d: any) => d.properties.units) || [];
      setUnits(allUnits);
      setLoading(false);
    };
    fetchUnits();
  }, []);

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <h1 className="text-3xl font-serif">Unit Inventory</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {units.map((u, i) => (
          <Card key={i} className="border-none shadow-md bg-white rounded-2xl p-4 text-center">
            <Home className="h-6 w-6 text-[#c9a84c] mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-lg">{u.unit_number}</p>
            <Badge variant="outline" className={cn("text-[10px] mt-2", u.status === 'vacant' ? 'text-amber-500' : 'text-green-500')}>
              {u.status.toUpperCase()}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  );
};

const CaretakerPortal: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<WaterReading />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/units" element={<UnitsPage />} />
    </Routes>
  );
};

export default CaretakerPortal;