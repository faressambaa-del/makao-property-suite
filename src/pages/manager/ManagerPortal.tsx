import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { toast } from 'sonner';
import { 
  Plus, 
  Home, 
  Users, 
  FileText, 
  Wallet, 
  Droplets, 
  Receipt, 
  Wrench,
  Search
} from 'lucide-react';
import { Spinner } from '../../components/ui/spinner';
import { Empty, EmptyTitle } from '../../components/ui/empty';
import { cn } from '@/lib/utils';

// Shared Helper for Manager Property IDs
const useManagerProperties = () => {
  const { user } = useAuth();
  const [propertyIds, setPropertyIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchManagerProps = async () => {
      const { data } = await supabase
        .from('property_staff')
        .select('property_id')
        .eq('user_id', user?.id)
        .eq('is_active', true);
      setPropertyIds(data?.map(d => d.property_id) || []);
      setLoading(false);
    };
    fetchManagerProps();
  }, [user]);

  return { propertyIds, loading };
};

const UnitsPage = () => {
  const { propertyIds, loading: propsLoading } = useManagerProperties();
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newUnit, setNewUnit] = useState({ unit_number: '', bedrooms: '', rent_amount: '', property_id: '' });

  useEffect(() => {
    if (!propsLoading && propertyIds.length > 0) fetchUnits();
  }, [propsLoading, propertyIds]);

  const fetchUnits = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('units')
      .select('*, tenants(full_name)')
      .in('property_id', propertyIds);
    setUnits(data || []);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('units').insert({
      ...newUnit,
      bedrooms: parseInt(newUnit.bedrooms),
      rent_amount: parseFloat(newUnit.rent_amount)
    });
    if (error) toast.error('Failed to add unit');
    else {
      toast.success('Unit added');
      setShowAdd(false);
      fetchUnits();
    }
  };

  if (propsLoading || loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-serif">Property Units</h2>
        <Button onClick={() => setShowAdd(true)} className="bg-[#1a1a18] rounded-xl"><Plus className="mr-2" /> Add Unit</Button>
      </div>

      {showAdd && (
        <Card className="rounded-2xl border-none shadow-xl p-6">
          <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Unit Number</Label>
              <Input value={newUnit.unit_number} onChange={e => setNewUnit({...newUnit, unit_number: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Property</Label>
              <Select onValueChange={v => setNewUnit({...newUnit, property_id: v})}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  {propertyIds.map(id => <SelectItem key={id} value={id}>{id}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Bedrooms</Label>
              <Input type="number" value={newUnit.bedrooms} onChange={e => setNewUnit({...newUnit, bedrooms: e.target.value})} required />
            </div>
            <div className="space-y-2">
              <Label>Rent Amount</Label>
              <Input type="number" value={newUnit.rent_amount} onChange={e => setNewUnit({...newUnit, rent_amount: e.target.value})} required />
            </div>
            <div className="col-span-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" className="bg-[#c9a84c]">Save Unit</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-black/5">
              <TableHead className="font-bold text-black/40 uppercase tracking-widest text-xs px-8 h-16">Unit</TableHead>
              <TableHead className="font-bold text-black/40 uppercase tracking-widest text-xs h-16">Bedrooms</TableHead>
              <TableHead className="font-bold text-black/40 uppercase tracking-widest text-xs h-16">Rent</TableHead>
              <TableHead className="font-bold text-black/40 uppercase tracking-widest text-xs h-16">Status</TableHead>
              <TableHead className="font-bold text-black/40 uppercase tracking-widest text-xs h-16">Current Tenant</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {units.map(unit => (
              <TableRow key={unit.id} className="border-black/5 hover:bg-[#f7f5f0]/50 h-16 px-8">
                <TableCell className="font-semibold px-8">{unit.unit_number}</TableCell>
                <TableCell>{unit.bedrooms}</TableCell>
                <TableCell>KES {unit.rent_amount.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge className={cn("text-[10px]", unit.status === 'vacant' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700')}>
                    {unit.status.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell>{unit.tenants?.full_name || 'N/A'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

const TenantsPage = () => {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTenant, setNewTenant] = useState({ full_name: '', email: '', phone: '', national_id: '' });

  useEffect(() => { fetchTenants(); }, []);

  const fetchTenants = async () => {
    const { data } = await supabase.from('tenants').select('*');
    setTenants(data || []);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('tenants').insert(newTenant);
    if (error) toast.error('Failed to add tenant');
    else { toast.success('Tenant added'); setShowAdd(false); fetchTenants(); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-serif">Tenants</h2>
        <Button onClick={() => setShowAdd(true)} className="bg-[#1a1a18] rounded-xl"><Plus className="mr-2" /> Add Tenant</Button>
      </div>

      {showAdd && (
        <Card className="p-6 rounded-2xl">
          <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
            <Input placeholder="Full Name" value={newTenant.full_name} onChange={e => setNewTenant({...newTenant, full_name: e.target.value})} required />
            <Input placeholder="Email" value={newTenant.email} onChange={e => setNewTenant({...newTenant, email: e.target.value})} required />
            <Input placeholder="Phone" value={newTenant.phone} onChange={e => setNewTenant({...newTenant, phone: e.target.value})} required />
            <Input placeholder="National ID" value={newTenant.national_id} onChange={e => setNewTenant({...newTenant, national_id: e.target.value})} required />
            <div className="col-span-2 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" className="bg-[#c9a84c]">Save Tenant</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tenants.length > 0 ? tenants.map(t => (
          <Card key={t.id} className="rounded-[2rem] border-none shadow-xl p-6 group">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-2xl bg-[#f7f5f0] flex items-center justify-center text-[#c9a84c] group-hover:bg-[#c9a84c] group-hover:text-white transition-colors">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-serif text-lg">{t.full_name}</h3>
                <p className="text-xs text-black/40 italic">{t.national_id}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-black/60">
              <p className="flex items-center gap-2"><Wallet className="h-4 w-4" /> {t.email}</p>
              <p className="flex items-center gap-2"><Search className="h-4 w-4" /> {t.phone}</p>
            </div>
          </Card>
        )) : (
          <div className="col-span-full">
            <Empty className="border-none">
              <EmptyTitle className="text-black/40 font-body text-sm">No tenants registered yet</EmptyTitle>
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
};

const PaymentsPage = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      const { data } = await supabase.from('payments').select('*, leases(tenants(full_name), units(unit_number))').order('payment_date', { ascending: false });
      setPayments(data || []);
      setLoading(false);
    };
    fetchPayments();
  }, []);

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-serif">Payment Records</h2>
      <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="px-8 h-16">Tenant</TableHead>
              <TableHead className="h-16">Unit</TableHead>
              <TableHead className="h-16">Type</TableHead>
              <TableHead className="h-16">Amount</TableHead>
              <TableHead className="h-16">Date</TableHead>
              <TableHead className="h-16">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map(p => (
              <TableRow key={p.id}>
                <TableCell className="px-8">{p.leases?.tenants?.full_name}</TableCell>
                <TableCell>{p.leases?.units?.unit_number}</TableCell>
                <TableCell className="capitalize">{p.payment_type}</TableCell>
                <TableCell>KES {p.amount.toLocaleString()}</TableCell>
                <TableCell>{new Date(p.payment_date).toLocaleDateString()}</TableCell>
                <TableCell><Badge className="bg-green-100 text-green-700">PAID</Badge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

const WaterBillsPage = () => {
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBills = async () => {
      const { data } = await supabase.from('v_outstanding_water_bills').select('*');
      setBills(data || []);
      setLoading(false);
    };
    fetchBills();
  }, []);

  const markPaid = async (id: string) => {
    const { error } = await supabase.from('water_bills').update({ status: 'paid' }).eq('id', id);
    if (error) toast.error('Update failed');
    else { toast.success('Bill marked as paid'); setBills(bills.filter(b => b.id !== id)); }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-serif">Outstanding Water Bills</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {bills.map(b => (
          <Card key={b.id} className="rounded-[2rem] border-none shadow-xl p-8 relative overflow-hidden">
            {b.status === 'flagged' && (
              <div className="absolute top-0 left-0 right-0 bg-red-500 text-white text-[10px] uppercase font-bold text-center py-1">
                Flagged: {b.flag_reason || 'Anomaly detected'}
              </div>
            )}
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-[10px] text-black/30 uppercase tracking-widest font-bold">Unit {b.unit_number}</p>
                <h3 className="font-serif text-xl mt-1">{b.tenant_name}</h3>
              </div>
              <Badge className="bg-amber-100 text-amber-700">UNPAID</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-[#f7f5f0] rounded-2xl text-center">
                <p className="text-xs text-black/40">Consumed</p>
                <p className="font-serif text-lg">{b.units_consumed} m³</p>
              </div>
              <div className="p-4 bg-[#f7f5f0] rounded-2xl text-center">
                <p className="text-xs text-black/40">Amount</p>
                <p className="font-serif text-lg">KES {b.total_amount.toLocaleString()}</p>
              </div>
            </div>
            <Button onClick={() => markPaid(b.id)} className="w-full bg-[#1a1a18] rounded-xl h-12">Mark Paid</Button>
          </Card>
        ))}
        {bills.length === 0 && (
          <div className="col-span-full">
            <Empty className="border-none">
              <EmptyTitle className="text-black/40 font-body text-sm">All water bills are settled</EmptyTitle>
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
};

const MaintenancePage = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      const { data } = await supabase.from('maintenance_requests').select('*, units(unit_number)').order('created_at', { ascending: false });
      setRequests(data || []);
      setLoading(false);
    };
    fetchRequests();
  }, []);

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-serif">Maintenance Tracker</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {requests.length > 0 ? requests.map(r => (
          <Card key={r.id} className="rounded-[2rem] border-none shadow-xl p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-serif text-lg">{r.title}</h3>
                <p className="text-xs text-black/40">Unit {r.units?.unit_number} &bull; {r.category}</p>
              </div>
              <Badge className={cn("text-[10px]", r.priority === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700')}>
                {r.priority.toUpperCase()}
              </Badge>
            </div>
            <p className="text-sm text-black/60 mb-6 line-clamp-2">{r.description}</p>
            <div className="flex items-center justify-between pt-4 border-t border-black/5">
              <Badge variant="outline" className="border-black/10 text-black/40 text-[10px]">
                {r.status.replace('_', ' ').toUpperCase()}
              </Badge>
              <Button variant="ghost" className="text-xs text-[#c9a84c] font-bold">Update Status</Button>
            </div>
          </Card>
        )) : (
          <div className="col-span-full">
            <Empty className="border-none">
              <EmptyTitle className="text-black/40 font-body text-sm">No maintenance requests found</EmptyTitle>
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
};

const ManagerPortal: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<UnitsPage />} />
      <Route path="/units" element={<UnitsPage />} />
      <Route path="/tenants" element={<TenantsPage />} />
      <Route path="/leases" element={<div className="p-8 text-center"><Empty className="border-none"><EmptyTitle className="text-black/40 font-body text-sm">Leases management coming soon</EmptyTitle></Empty></div>} />
      <Route path="/payments" element={<PaymentsPage />} />
      <Route path="/water" element={<WaterBillsPage />} />
      <Route path="/expenses" element={<div className="p-8 text-center"><Empty className="border-none"><EmptyTitle className="text-black/40 font-body text-sm">Expense tracking coming soon</EmptyTitle></Empty></div>} />
      <Route path="/maintenance" element={<MaintenancePage />} />
    </Routes>
  );
};

export default ManagerPortal;