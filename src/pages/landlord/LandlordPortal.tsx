import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/tabs';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from 'sonner';
import { 
  Plus, 
  TrendingUp, 
  Users, 
  Building2, 
  Check, 
  X,
  ChevronRight,
  Download,
  FileText,
  Wallet,
  Droplets
} from 'lucide-react';
import { Spinner } from '../../components/ui/spinner';
import { Empty, EmptyTitle } from '../../components/ui/empty';
import { cn } from '@/lib/utils';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [rentDue, setRentDue] = useState<any[]>([]);
  const [expiringLeases, setExpiringLeases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      // Fetch occupancy from view
      const { data: occupancy } = await supabase.from('v_occupancy').select('*');
      
      // Fetch rent collected this month
      const { data: rentData } = await supabase
        .from('payments')
        .select('amount')
        .eq('payment_type', 'rent')
        .gte('payment_date', firstDayOfMonth);
      
      const rentCollected = rentData?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

      // Fetch water revenue
      const { data: waterData } = await supabase
        .from('water_bills')
        .select('total_amount')
        .gte('created_at', firstDayOfMonth);
      
      const waterRevenue = waterData?.reduce((acc, curr) => acc + curr.total_amount, 0) || 0;

      // Fetch expenses
      const { data: expenseData } = await supabase
        .from('expenses')
        .select('amount')
        .gte('expense_date', firstDayOfMonth);
      
      const expenses = expenseData?.reduce((acc, curr) => acc + curr.amount, 0) || 0;

      setStats({
        occupancy: occupancy?.[0]?.occupancy_rate || 0,
        rentCollected,
        waterRevenue,
        expenses
      });

      // Fetch rent due and expiring leases from views
      const { data: rentDueData } = await supabase.from('v_rent_due').select('*').limit(5);
      const { data: expiringData } = await supabase.from('v_expiring_leases').select('*').limit(5);

      setRentDue(rentDueData || []);
      setExpiringLeases(expiringData || []);

    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        <h1 className="text-4xl font-serif text-[#1a1a18]">Overview</h1>
        <p className="text-black/50 mt-1">Real-time portfolio performance tracking</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-xl bg-white rounded-[2rem] p-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-black/40 uppercase tracking-widest">Occupancy</CardTitle>
            <Building2 className="h-5 w-5 text-[#c9a84c]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">{stats?.occupancy}%</div>
            <p className="text-xs text-[#c9a84c] mt-2 flex items-center gap-1 font-semibold">
              <TrendingUp className="h-3 w-3" /> Target 95%
            </p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white rounded-[2rem] p-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-black/40 uppercase tracking-widest">Rent Collected</CardTitle>
            <Wallet className="h-5 w-5 text-[#c9a84c]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">KES {stats?.rentCollected.toLocaleString()}</div>
            <p className="text-xs text-black/40 mt-2 italic">Current month</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white rounded-[2rem] p-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-black/40 uppercase tracking-widest">Water Revenue</CardTitle>
            <Droplets className="h-5 w-5 text-[#c9a84c]" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">KES {stats?.waterRevenue.toLocaleString()}</div>
            <p className="text-xs text-black/40 mt-2 italic">Current month</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white rounded-[2rem] p-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-black/40 uppercase tracking-widest">Expenses</CardTitle>
            <TrendingUp className="h-5 w-5 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-serif">KES {stats?.expenses.toLocaleString()}</div>
            <p className="text-xs text-black/40 mt-2 italic">Current month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden">
          <CardHeader className="px-8 pt-8">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-serif">Rent Status</CardTitle>
              <NavLink to="/landlord/reports" className="text-sm text-[#c9a84c] font-semibold hover:underline">View All</NavLink>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="space-y-4">
              {rentDue.length > 0 ? rentDue.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-[#f7f5f0] hover:bg-[#c9a84c]/5 transition-colors">
                  <div>
                    <p className="font-semibold text-sm">Unit {item.unit_number}</p>
                    <p className="text-xs text-black/40">{item.tenant_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-serif">KES {item.rent_amount.toLocaleString()}</p>
                    <Badge className={cn(
                      "text-[10px] mt-1 h-5",
                      item.amount_paid >= item.rent_amount ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {item.amount_paid >= item.rent_amount ? 'PAID' : 'OVERDUE'}
                    </Badge>
                  </div>
                </div>
              )) : (
                <Empty className="border-none">
                  <EmptyTitle className="text-black/40 font-body text-sm">No rent records found</EmptyTitle>
                </Empty>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] overflow-hidden">
          <CardHeader className="px-8 pt-8">
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-serif">Expiring Leases</CardTitle>
              <NavLink to="/landlord/reports" className="text-sm text-[#c9a84c] font-semibold hover:underline">View All</NavLink>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <div className="space-y-4">
              {expiringLeases.length > 0 ? expiringLeases.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-[#f7f5f0] hover:bg-[#c9a84c]/5 transition-colors">
                  <div>
                    <p className="font-semibold text-sm">Unit {item.unit_number}</p>
                    <p className="text-xs text-black/40">{item.tenant_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-black/60 font-medium">{new Date(item.end_date).toLocaleDateString()}</p>
                    <Badge variant="outline" className="text-[10px] mt-1 h-5 border-amber-200 text-amber-700">
                      {item.days_remaining} days left
                    </Badge>
                  </div>
                </div>
              )) : (
                <Empty className="border-none">
                  <EmptyTitle className="text-black/40 font-body text-sm">No leases expiring soon</EmptyTitle>
                </Empty>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const PropertiesPage = () => {
  const { user } = useAuth();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [county, setCounty] = useState('');
  const [type, setType] = useState('residential');
  const [units, setUnits] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('properties')
        .select(`*, v_occupancy(occupancy_rate)`)
        .eq('owner_id', user?.id);
      
      if (error) throw error;
      setProperties(data || []);
    } catch (err) {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('properties').insert({
        name, address, city, county, 
        property_type: type, 
        total_units: parseInt(units),
        owner_id: user?.id
      });
      if (error) throw error;
      toast.success('Property added successfully');
      setShowAdd(false);
      fetchProperties();
    } catch (err) {
      toast.error('Failed to add property');
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-serif text-[#1a1a18]">Properties</h1>
          <p className="text-black/50 mt-1">Manage your real estate portfolio</p>
        </div>
        <Button 
          onClick={() => setShowAdd(true)}
          className="bg-[#1a1a18] text-white rounded-xl h-12 px-6 shadow-xl hover:translate-y-[-2px] transition-all"
        >
          <Plus className="mr-2 h-5 w-5" /> Add Property
        </Button>
      </div>

      {showAdd && (
        <Card className="border-none shadow-2xl bg-white rounded-[2rem] p-8">
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Property Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={address} onChange={e => setAddress(e.target.value)} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input value={city} onChange={e => setCity(e.target.value)} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>County</Label>
                <Input value={county} onChange={e => setCounty(e.target.value)} required className="h-12 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="residential">Residential</SelectItem>
                    <SelectItem value="commercial">Commercial</SelectItem>
                    <SelectItem value="mixed">Mixed-Use</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Total Units</Label>
                <Input type="number" value={units} onChange={e => setUnits(e.target.value)} required className="h-12 rounded-xl" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" className="bg-[#c9a84c] text-white h-12 px-8 rounded-xl">Save Property</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {properties.length > 0 ? properties.map(p => (
          <Card key={p.id} className="border-none shadow-xl bg-white rounded-[2.5rem] overflow-hidden group hover:translate-y-[-4px] transition-all duration-300">
            <div className="h-40 bg-[#c9a84c]/10 flex items-center justify-center">
              <Building2 className="h-16 w-16 text-[#c9a84c]/40 group-hover:scale-110 transition-transform" />
            </div>
            <CardContent className="p-8">
              <Badge className="bg-[#c9a84c]/10 text-[#c9a84c] border-none mb-4 uppercase tracking-widest text-[10px]">
                {p.property_type}
              </Badge>
              <h3 className="text-2xl font-serif text-[#1a1a18]">{p.name}</h3>
              <p className="text-black/40 text-sm mt-1">{p.address}, {p.city}</p>
              
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="p-4 bg-[#f7f5f0] rounded-2xl">
                  <p className="text-[10px] text-black/30 uppercase tracking-widest font-bold">Units</p>
                  <p className="text-lg font-serif">{p.total_units}</p>
                </div>
                <div className="p-4 bg-[#f7f5f0] rounded-2xl">
                  <p className="text-[10px] text-black/30 uppercase tracking-widest font-bold">Occupancy</p>
                  <p className="text-lg font-serif">{p.v_occupancy?.[0]?.occupancy_rate || 0}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full">
            <Empty className="border-none">
              <EmptyTitle className="text-black/40 font-body text-sm">You haven't added any properties yet</EmptyTitle>
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
};

const UsersPage = () => {
  const { user } = useAuth();
  const [pending, setPending] = useState<any[]>([]);
  const [approved, setApproved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      // Fetch pending from view
      const { data: pendingData } = await supabase
        .from('v_pending_requests')
        .select('*')
        .eq('landlord_id', user?.id);
      
      // Fetch approved users joined with property_staff
      const { data: approvedData } = await supabase
        .from('profiles')
        .select(`
          *,
          property_staff!inner(property_id, is_active, properties(name, owner_id))
        `)
        .eq('property_staff.properties.owner_id', user?.id)
        .eq('property_staff.is_active', true);

      setPending(pendingData || []);
      setApproved(approvedData || []);
    } catch (err) {
      toast.error('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      const { error } = await supabase.rpc('approve_user_request', { request_id: id });
      if (error) throw error;
      toast.success('User approved');
      fetchUsers();
    } catch (err) {
      toast.error('Approval failed');
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectionReason) {
      setRejectingId(id);
      return;
    }
    try {
      const { error } = await supabase.rpc('reject_user_request', { request_id: id, reason: rejectionReason });
      if (error) throw error;
      toast.success('User rejected');
      setRejectingId(null);
      setRejectionReason('');
      fetchUsers();
    } catch (err) {
      toast.error('Rejection failed');
    }
  };

  const handleRemove = async (profileId: string) => {
    try {
      // 1. Mark staff as inactive
      const { error: staffErr } = await supabase
        .from('property_staff')
        .update({ is_active: false })
        .eq('user_id', profileId);
      
      if (staffErr) throw staffErr;

      // 2. Unapprove profile
      const { error: profileErr } = await supabase
        .from('profiles')
        .update({ is_approved: false })
        .eq('id', profileId);
      
      if (profileErr) throw profileErr;

      toast.success('User access removed');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to remove access');
    }
  };

  if (loading) return <div className="flex h-64 items-center justify-center"><Spinner /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-serif text-[#1a1a18]">Users</h1>
        <p className="text-black/50 mt-1">Manage staff and tenant access requests</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-8">
        <TabsList className="bg-[#f7f5f0] p-1 rounded-2xl h-14 border border-black/5">
          <TabsTrigger value="pending" className="rounded-xl px-8 h-12 data-[state=active]:bg-white data-[state=active]:shadow-lg">
            Pending Approval ({pending.length})
          </TabsTrigger>
          <TabsTrigger value="approved" className="rounded-xl px-8 h-12 data-[state=active]:bg-white data-[state=active]:shadow-lg">
            Approved Users ({approved.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-6">
          {pending.length > 0 ? pending.map(req => (
            <Card key={req.id} className="border-none shadow-xl bg-white rounded-[2rem] overflow-hidden p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-[#c9a84c]/10 flex items-center justify-center text-[#c9a84c]">
                    <Users className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-serif">{req.full_name}</h3>
                    <p className="text-sm text-black/50">{req.email} &bull; {req.phone}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge className="bg-purple-100 text-purple-700 uppercase text-[10px] h-5">{req.requested_role}</Badge>
                      <Badge variant="outline" className="border-black/5 text-black/40 text-[10px] h-5">{req.property_name}</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex-1 max-w-md bg-[#f7f5f0] p-4 rounded-2xl italic text-sm text-black/60">
                  "{req.message || 'No message provided'}"
                </div>

                <div className="flex items-center gap-3">
                  <Button 
                    onClick={() => handleApprove(req.id)}
                    className="bg-green-500 text-white hover:bg-green-600 rounded-xl h-12 px-6 shadow-lg shadow-green-500/20"
                  >
                    <Check className="mr-2 h-4 w-4" /> Approve
                  </Button>
                  <Button 
                    variant="ghost" 
                    onClick={() => setRejectingId(req.id)}
                    className="text-red-500 hover:bg-red-50 rounded-xl h-12 px-6"
                  >
                    <X className="mr-2 h-4 w-4" /> Reject
                  </Button>
                </div>
              </div>
              
              {rejectingId === req.id && (
                <div className="mt-6 pt-6 border-t border-black/5 flex items-center gap-4 animate-in slide-in-from-top-2">
                  <Input 
                    placeholder="Reason for rejection..." 
                    value={rejectionReason} 
                    onChange={e => setRejectionReason(e.target.value)} 
                    className="h-12 rounded-xl"
                  />
                  <Button onClick={() => handleReject(req.id)} className="bg-red-500 text-white rounded-xl h-12 px-6">Submit Rejection</Button>
                  <Button variant="ghost" onClick={() => setRejectingId(null)}>Cancel</Button>
                </div>
              )}
            </Card>
          )) : (
            <Empty className="border-none">
              <EmptyTitle className="text-black/40 font-body text-sm">No pending requests at the moment</EmptyTitle>
            </Empty>
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approved.length > 0 ? approved.map(user => (
              <Card key={user.id} className="border-none shadow-xl bg-white rounded-[2rem] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-[#1a1a18] flex items-center justify-center text-white">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg">{user.full_name}</h3>
                      <p className="text-xs text-black/40">{user.email}</p>
                    </div>
                  </div>
                  <Badge className="bg-[#c9a84c]/10 text-[#c9a84c] border-none uppercase text-[10px] h-5">{user.role}</Badge>
                </div>
                
                <div className="mt-6 flex items-center justify-between p-4 bg-[#f7f5f0] rounded-2xl">
                  <div>
                    <p className="text-[10px] text-black/30 uppercase tracking-widest font-bold">Assigned Property</p>
                    <p className="text-sm font-medium">{user.property_staff?.[0]?.properties?.name || 'N/A'}</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleRemove(user.id)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
                    title="Remove Access"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </Card>
            )) : (
              <Empty className="border-none">
                <EmptyTitle className="text-black/40 font-body text-sm">No approved users found</EmptyTitle>
              </Empty>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const ReportsPage = () => {
  const cards = [
    { title: 'Monthly P&L', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
    { title: 'Rent Collection Rate', icon: Wallet, color: 'text-blue-500', bg: 'bg-blue-50' },
    { title: 'Water Billing Summary', icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50' },
    { title: 'Vacancy Report', icon: Building2, color: 'text-amber-500', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-4xl font-serif text-[#1a1a18]">Reports</h1>
        <p className="text-black/50 mt-1">Detailed analytics and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {cards.map(c => (
          <Card key={c.title} className="border-none shadow-xl bg-white rounded-[2.5rem] overflow-hidden group cursor-pointer hover:translate-y-[-4px] transition-all">
            <CardHeader className={`h-32 ${c.bg} flex items-center justify-center`}>
              <c.icon className={`h-12 w-12 ${c.color} group-hover:scale-110 transition-transform`} />
            </CardHeader>
            <CardContent className="p-8 text-center">
              <h3 className="text-xl font-serif text-[#1a1a18]">{c.title}</h3>
              <p className="text-sm text-black/40 mt-2 italic">Generate full report</p>
              <Button variant="ghost" className="mt-6 rounded-xl hover:bg-[#f7f5f0] w-full">
                View Insights <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-2xl bg-white rounded-[2.5rem] p-12 text-center space-y-4">
        <div className="h-16 w-16 bg-[#f7f5f0] rounded-3xl mx-auto flex items-center justify-center">
          <FileText className="h-8 w-8 text-[#c9a84c]" />
        </div>
        <h2 className="text-2xl font-serif">Comprehensive Portfolio Audit</h2>
        <p className="text-black/50 max-w-lg mx-auto leading-relaxed">
          Download a full yearly performance audit including all properties, staff metrics, and detailed financial breakdowns.
        </p>
        <Button className="bg-[#1a1a18] text-white rounded-xl h-14 px-10 shadow-xl mt-6">
          <Download className="mr-2 h-5 w-5" /> Download PDF Report
        </Button>
      </Card>
    </div>
  );
};

const LandlordPortal: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/properties" element={<PropertiesPage />} />
      <Route path="/users" element={<UsersPage />} />
      <Route path="/reports" element={<ReportsPage />} />
    </Routes>
  );
};

export default LandlordPortal;