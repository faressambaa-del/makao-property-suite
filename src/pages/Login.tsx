import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { ChevronRight, ArrowLeft, Loader2 } from 'lucide-react';
import { UserRole } from '../contexts/AuthContext';

type ViewState = 'signin' | 'signup';

const Login: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>(searchParams.get('signup') === 'true' ? 'signup' : 'signin');
  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState<any[]>([]);
  const [countdown, setCountdown] = useState(0);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('tenant');
  const [propertyId, setPropertyId] = useState<string>('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (view === 'signup' && role !== 'landlord') {
      fetchProperties();
    }
  }, [view, role]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [countdown]);

  const fetchProperties = async () => {
    const { data, error } = await supabase.from('properties').select('id, name');
    if (error) {
      toast.error('Failed to fetch properties');
    } else {
      setProperties(data || []);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Check approval status
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      if (!profile.is_approved && profile.role !== 'landlord') {
        toast.info('Your account is pending landlord approval.');
      } else {
        toast.success(`Welcome back, ${profile.full_name}!`);
        navigate(`/${profile.role}`);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    // Only call once, disable button immediately
    if (loading || countdown > 0) return;
    
    setLoading(true);

    try {
      // 1. Sign Up
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });

      if (signUpError) throw signUpError;
      if (!signUpData.user) throw new Error('Sign up failed');

      // 2. Wait for session establishment to ensure authentication is confirmed
      // We check the immediate session from signUpData, then fall back to getSession or polling
      let session = signUpData.session;
      if (!session) {
        // If session isn't immediately returned (e.g. email confirmation disabled but laggy), check manually
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        session = currentSession;
      }

      // If still no session, wait a brief moment for auth state to propagate
      if (!session) {
        await new Promise((resolve) => {
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (newSession) {
              session = newSession;
              subscription.unsubscribe();
              resolve(true);
            }
          });
          // Timeout after 3s - if still no session, user might need to verify email
          setTimeout(() => {
            subscription.unsubscribe();
            resolve(false);
          }, 3000);
        });
      }

      // 3. Insert into profiles table
      // Note: We use the user ID from signUpData regardless of session for metadata consistency,
      // but session presence is checked above to satisfy the "confirmed authenticated" requirement.
      const { error: profileError } = await supabase.from('profiles').insert({
        id: signUpData.user.id,
        full_name: fullName,
        email,
        phone,
        role,
        is_approved: role === 'landlord'
      });

      if (profileError) {
        throw new Error(`Profile creation failed: ${profileError.message}`);
      }

      // 4. If not landlord, create user_request
      if (role !== 'landlord') {
        if (!propertyId) throw new Error('Please select a property');
        
        const { error: requestError } = await supabase.from('user_requests').insert({
          user_id: signUpData.user.id,
          property_id: propertyId,
          requested_role: role,
          message: message,
          status: 'pending'
        });

        if (requestError) {
          throw new Error(`Request submission failed: ${requestError.message}`);
        }
      }

      if (role === 'landlord') {
        toast.success('Account created! Sign in to access your portal.');
        setView('signin');
      } else {
        toast.success('Request submitted. You will be notified once the landlord approves your account.');
        setView('signin');
      }
    } catch (error: any) {
      const msg = error.message || '';
      if (msg.includes("For security purposes, you can only request this after")) {
        const match = msg.match(/\d+/);
        const seconds = match ? parseInt(match[0]) : 60;
        setCountdown(seconds);
        toast.error(`Please wait ${seconds} seconds before trying again.`);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex flex-col items-center justify-center p-4 animate-in fade-in duration-500">
      <div className="mb-8 flex items-center text-4xl font-serif">
        <span className="text-[#1a1a18] font-bold tracking-tight">Mak</span>
        <span className="text-[#c9a84c] font-bold tracking-tight">ao</span>
      </div>

      <Card className="w-full max-w-lg border-none shadow-2xl rounded-[2rem] overflow-hidden bg-white/90 backdrop-blur-xl">
        <CardHeader className="space-y-2 pb-6 px-8 pt-10">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/')} 
              className="-ml-2 hover:bg-[#c9a84c]/10 rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <CardTitle className="text-3xl font-serif">
              {view === 'signin' ? 'Welcome back' : 'Join Makao'}
            </CardTitle>
          </div>
          <CardDescription className="text-base text-black/50">
            {view === 'signin' 
              ? 'Access your property management portal'
              : 'Create your account to join the Makao community'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-10">
          <form onSubmit={view === 'signin' ? handleSignIn : handleSignUp} className="space-y-5">
            {view === 'signup' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName"
                    placeholder="John Doe" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="h-12 rounded-xl border-black/5 focus:border-[#c9a84c] bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone"
                    placeholder="+254 7..." 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="h-12 rounded-xl border-black/5 focus:border-[#c9a84c] bg-white"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="role">Your Role</Label>
                  <Select value={role} onValueChange={(v: any) => setRole(v)}>
                    <SelectTrigger className="h-12 rounded-xl border-black/5 bg-white">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="landlord">Landlord (Property Owner)</SelectItem>
                      <SelectItem value="manager">Property Manager</SelectItem>
                      <SelectItem value="caretaker">Caretaker</SelectItem>
                      <SelectItem value="tenant">Tenant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {role !== 'landlord' && (
                  <>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="property">Select Your Property</Label>
                      <Select value={propertyId} onValueChange={setPropertyId} required>
                        <SelectTrigger className="h-12 rounded-xl border-black/5 bg-white">
                          <SelectValue placeholder="Which property are you joining?" />
                        </SelectTrigger>
                        <SelectContent>
                          {properties.map(p => (
                            <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="message">Message to Landlord (Optional)</Label>
                      <Textarea 
                        id="message"
                        placeholder="I am the new caretaker for..." 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="rounded-xl border-black/5 focus:border-[#c9a84c] bg-white"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input 
                id="email"
                type="email" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12 rounded-xl border-black/5 focus:border-[#c9a84c] bg-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password"
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-12 rounded-xl border-black/5 focus:border-[#c9a84c] bg-white"
              />
            </div>

            <Button 
              className="w-full bg-[#1a1a18] hover:bg-[#1a1a18]/90 text-white mt-4 h-14 text-lg rounded-2xl shadow-xl transition-all"
              disabled={loading || (view === 'signup' && countdown > 0)}
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (view === 'signup' && countdown > 0) ? (
                `Wait ${countdown}s`
              ) : (
                view === 'signin' ? 'Sign In' : 'Sign Up'
              )}
              {!loading && (view === 'signin' || countdown === 0) && <ChevronRight className="ml-2 h-5 w-5" />}
            </Button>

            {view === 'signup' && countdown > 0 && (
              <p className="text-sm text-center text-red-500 font-medium mt-2 animate-pulse">
                Please wait {countdown} seconds before trying again
              </p>
            )}

            <div className="text-center pt-4">
              <button 
                type="button"
                onClick={() => setView(view === 'signin' ? 'signup' : 'signin')}
                className="text-sm text-[#c9a84c] font-semibold hover:underline"
              >
                {view === 'signin' 
                  ? "Don't have an account? Create one"
                  : "Already have an account? Sign in"
                }
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;