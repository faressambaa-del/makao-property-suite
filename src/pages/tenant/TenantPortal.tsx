import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Label } from '../../components/ui/label';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { 
  Wallet, 
  Droplets, 
  Calendar, 
  CheckCircle2, 
  Download,
  Plus,
  Camera,
  Loader2,
  FileText
} from 'lucide-react';
import { Spinner } from '../../components/ui/spinner';
import { Empty, EmptyTitle } from '../../components/ui/empty';
import { cn } from '@/lib/utils';

const TenantHome = () => {
  const { profile } = useAuth();
  const [activeLease, setActiveLease] = useState<any>(null);
  const [latestWater, setLatestWater] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTenantData();
  }, []);

  const fetchTenantData = async () => {
    try {
      // Fetch lease and unit
      const { data: leaseData } = await supabase
        .from('leases')
        .select('*, units(unit_number, property_id)')
        .eq('tenant_id', profile?.id)
        .eq('status', 'active')
        .single();
      
      setActiveLease(leaseData);

      if (leaseData) {
        const { data: waterData } = await supabase
          .from('water_bills')
          .select('*')
          .eq('unit_id', leaseData.unit_id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        setLatestWater(waterData);
      }
    } catch (err) {
      console.log('No active lease found');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-[#c9a84c] font-bold uppercase tracking-[0.3em] text-xs">Resident Portal</p>
          <h1 className="text-5xl font-serif text-[#1a1a18]">Hello, {profile?.full_name.split(' ')[0]}</h1>
          <p className="text-black/50 text-lg">Welcome home to Unit {activeLease?.units?.unit_number || 'N/A'}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="bg-[#1a1a18] text-white rounded-2xl h-14 px-8 shadow-xl">
            <Plus className="mr-2 h-5 w-5" /> Quick Maintenance
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden p-8 hover:translate-y-[-4px] transition-all">
          <div className="flex justify-between items-start mb-6">
            <div className="h-14 w-14 bg-green-50 rounded-2xl flex items-center justify-center text-green-500">
              <Wallet className="h-7 w-7" />
            </div>
            <Badge className="bg-green-100 text-green-700 uppercase text-[10px]">Rent Paid</Badge>
          </div>
          <h3 className="text-sm font-medium text-black/40 uppercase tracking-widest mb-1">Rent Balance</h3>
          <p className="text-4xl font-serif">KES 0.00</p>
          <p className="text-xs text-black/40 mt-4">Next payment due: <span className="text-black font-semibold">1st {new Date().toLocaleString('default', { month: 'long' })}</span></p>
        </Card>

        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden p-8 hover:translate-y-[-4px] transition-all">
          <div className="flex justify-between items-start mb-6">
            <div className="h-14 w-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
              <Droplets className="h-7 w-7" />
            </div>
            <Badge className={cn("uppercase text-[10px]", latestWater?.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>
              {latestWater?.status || 'No Bill'}
            </Badge>
          </div>
          <h3 className="text-sm font-medium text-black/40 uppercase tracking-widest mb-1">Latest Water Bill</h3>
          <p className="text-4xl font-serif">KES {latestWater?.total_amount || 0}</p>
          <p className="text-xs text-black/40 mt-4">Billing period: <span className="text-black font-semibold">{latestWater ? new Date(latestWater.created_at).toLocaleDateString() : 'N/A'}</span></p>
        </Card>

        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden p-8 hover:translate-y-[-4px] transition-all">
          <div className="flex justify-between items-start mb-6">
            <div className="h-14 w-14 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-500">
              <Calendar className="h-7 w-7" />
            </div>
            <Badge className="bg-purple-100 text-purple-700 uppercase text-[10px]">Active</Badge>
          </div>
          <h3 className="text-sm font-medium text-black/40 uppercase tracking-widest mb-1">Lease Expiry</h3>
          <p className="text-4xl font-serif">{activeLease ? Math.ceil((new Date(activeLease.end_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) : 0} <span className="text-sm font-sans font-normal text-black/40">Days left</span></p>
          <p className="text-xs text-black/40 mt-4">Contract ends: <span className="text-black font-semibold">{activeLease ? new Date(activeLease.end_date).toLocaleDateString() : 'N/A'}</span></p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
        <div className="space-y-6">
          <h2 className="text-2xl font-serif flex items-center gap-2"><CheckCircle2 className="h-6 w-6 text-[#c9a84c]" /> Recent Activity</h2>
          <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden p-4 space-y-4">
            <div className="p-6 rounded-2xl bg-[#f7f5f0] border border-black/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600"><Wallet className="h-5 w-5" /></div>
                <div>
                  <p className="text-sm font-semibold">Rent Payment Received</p>
                  <p className="text-xs text-black/40">Ref: MP9A3X45L</p>
                </div>
              </div>
              <p className="font-serif text-sm">KES 45,000</p>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <h2 className="text-2xl font-serif flex items-center gap-2"><FileText className="h-6 w-6 text-[#c9a84c]" /> Documents</h2>
          <div className="bg-white rounded-[2.5rem] shadow-xl p-8 space-y-6">
            <div className="flex items-center justify-between p-4 hover:bg-[#f7f5f0] rounded-2xl transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <FileText className="h-6 w-6 text-black/20 group-hover:text-[#c9a84c] transition-colors" />
                <span className="font-medium">Signed Lease Agreement</span>
              </div>
              <Download className="h-5 w-5 text-black/20 group-hover:text-black" />
            </div>
            <div className="flex items-center justify-between p-4 hover:bg-[#f7f5f0] rounded-2xl transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <FileText className="h-6 w-6 text-black/20 group-hover:text-[#c9a84c] transition-colors" />
                <span className="font-medium">Community Guidelines</span>
              </div>
              <Download className="h-5 w-5 text-black/20 group-hover:text-black" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MaintenanceForm = () => {
  const { user } = useAuth();
  const [activeLease, setActiveLease] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.from('leases').select('unit_id').eq('tenant_id', user?.id).eq('status', 'active').single();
      setActiveLease(data);
      fetchRequests();
    };
    init();
  }, [user]);

  const fetchRequests = async () => {
    const { data } = await supabase.from('maintenance_requests').select('*').eq('reported_by', user?.id).order('created_at', { ascending: false });
    setRequests(data || []);
  };

  const [formData, setFormData] = useState({ title: '', category: 'plumbing', description: '' });
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLease) return toast.error('No active lease found');
    setLoading(true);
    try {
      let photoPath = null;
      if (file) {
        const ext = file.name.split('.').pop();
        const path = `maintenance/${Date.now()}.${ext}`;
        const { data } = await supabase.storage.from('maintenance').upload(path, file);
        photoPath = data?.path;
      }

      const { error } = await supabase.from('maintenance_requests').insert({
        ...formData,
        unit_id: activeLease.unit_id,
        reported_by: user?.id,
        photo_path: photoPath,
        status: 'pending',
        priority: 'normal'
      });
      if (error) throw error;
      toast.success('Maintenance request logged');
      setFormData({ title: '', category: 'plumbing', description: '' });
      setFile(null);
      fetchRequests();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-serif">Maintenance Request</h1>
        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Issue Title</Label>
              <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g., Leaking kitchen tap" required className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={v => setFormData({...formData, category: v})}>
                <SelectTrigger className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="plumbing">Plumbing</SelectItem>
                  <SelectItem value="electrical">Electrical</SelectItem>
                  <SelectItem value="carpentry">Carpentry</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Tell us more about the issue..." required className="min-h-[120px] rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Attach Photo (Optional)</Label>
              <div className="relative h-14">
                <Input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="opacity-0 absolute inset-0 z-10 cursor-pointer" />
                <div className="absolute inset-0 border border-dashed border-black/10 rounded-xl flex items-center justify-center gap-2 text-black/40 bg-[#f7f5f0]/30">
                  <Camera className="h-5 w-5" /> {file ? file.name : 'Click to upload a photo'}
                </div>
              </div>
            </div>
            <Button disabled={loading} className="w-full h-14 bg-[#1a1a18] text-white rounded-2xl text-lg shadow-xl">
              {loading ? <Loader2 className="animate-spin" /> : 'Log Maintenance Issue'}
            </Button>
          </form>
        </Card>

        <div className="space-y-6 pt-12">
          <h2 className="text-2xl font-serif">Request History</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {requests.length > 0 ? requests.map(r => (
              <Card key={r.id} className="border-none shadow-xl bg-white rounded-[2rem] p-6">
                <div className="flex justify-between mb-4">
                  <Badge className="bg-purple-50 text-purple-600 uppercase text-[10px] h-5 border-none">{r.category}</Badge>
                  <Badge variant="outline" className={cn("uppercase text-[10px] h-5 border-none px-2", r.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>
                    {r.status.replace('_', ' ')}
                  </Badge>
                </div>
                <h4 className="font-serif text-lg mb-2">{r.title}</h4>
                <p className="text-sm text-black/40 line-clamp-2">{r.description}</p>
              </Card>
            )) : (
              <div className="col-span-full">
                <Empty className="border-none">
                  <EmptyTitle className="text-black/40 font-body text-sm">No previous requests found</EmptyTitle>
                </Empty>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const TenantPortal: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<TenantHome />} />
      <Route path="/maintenance" element={<MaintenanceForm />} />
      <Route path="/lease" element={<div className="p-8 text-center"><Empty className="border-none"><EmptyTitle className="text-black/40 font-body text-sm">Lease details coming soon</EmptyTitle></Empty></div>} />
      <Route path="/payments" element={<div className="p-8 text-center"><Empty className="border-none"><EmptyTitle className="text-black/40 font-body text-sm">Payment history coming soon</EmptyTitle></Empty></div>} />
      <Route path="/water" element={<div className="p-8 text-center"><Empty className="border-none"><EmptyTitle className="text-black/40 font-body text-sm">Water bills coming soon</EmptyTitle></Empty></div>} />
    </Routes>
  );
};

export default TenantPortal;