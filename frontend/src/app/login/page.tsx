'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Loader2, Warehouse, TrendingUp, Shield, Clock, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { loginUser } from '@/lib/api/auth';
import SplashScreen from '@/components/SplashScreen';

const carouselImages = [
  {
    url: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=1200&auto=format&fit=crop',
    title: 'Smart Inventory Management',
    description: 'Optimize your storage operations with our advanced real-time inventory management system.',
  },
  {
    url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&auto=format&fit=crop',
    title: 'Complete Traceability',
    description: 'Track every product movement with full traceability and detailed reports.',
  },
  {
    url: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=1200&auto=format&fit=crop',
    title: 'Modern Warehouse',
    description: 'Solution adapted for large warehouses and growing businesses in Morocco.',
  },
  {
    url: 'https://images.unsplash.com/photo-1578574577315-3fbeb0cecdc2?w=1200&auto=format&fit=crop',
    title: 'Optimized Logistics',
    description: 'Reduce costs and increase efficiency with our logistics management tools.',
  },
];

const features = [
  {
    icon: Warehouse,
    title: 'Multi-Warehouse Management',
    description: 'Manage multiple warehouses from a single platform',
  },
  {
    icon: TrendingUp,
    title: 'Real-Time Analytics',
    description: 'Dashboards and reports for informed decisions',
  },
  {
    icon: Shield,
    title: 'Maximum Security',
    description: 'Data protection with advanced encryption',
  },
  {
    icon: Clock,
    title: '24/7 Availability',
    description: 'Access your stock anytime, anywhere',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await loginUser(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError('Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <div className="flex min-h-screen animate-in fade-in duration-700">
      <div className="relative hidden lg:flex lg:w-1/2 lg:flex-col bg-gradient-to-br from-blue-900 to-blue-700 overflow-hidden animate-in slide-in-from-left duration-1000">
        {carouselImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `url(${image.url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />
          </div>
        ))}

        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <Package className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">StockMaster</h1>
              <p className="text-sm text-white/80">Professional Edition</p>
            </div>
          </div>

          <div className="cursor-pointer" onClick={() => setShowInfo(!showInfo)}>
            <h2 className="text-4xl font-bold text-white mb-4">
              {carouselImages[currentSlide].title}
            </h2>
            <p className="text-lg text-white/90 max-w-lg">
              {carouselImages[currentSlide].description}
            </p>
            <p className="text-sm text-white/70 mt-4">
              Click to see more information
            </p>
          </div>

          <div className="flex gap-2">
            {carouselImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentSlide(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/50'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {showInfo && (
          <div
            className="absolute inset-0 z-30 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8"
            onClick={() => setShowInfo(false)}
          >
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Our Services</h3>
              <div className="grid grid-cols-2 gap-6">
                {features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
                      <feature.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{feature.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button onClick={() => setShowInfo(false)} className="mt-8 w-full">
                Close
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white animate-in slide-in-from-right duration-1000">
        <div className="w-full max-w-md animate-in zoom-in duration-700 delay-300">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg">
              <Package className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              StockMaster
            </h1>
            <p className="mt-2 text-sm text-gray-600">Professional Edition</p>
          </div>
          
          <Card className="border-0 shadow-2xl backdrop-blur-sm bg-white/95 animate-in fade-in slide-in-from-bottom duration-700 delay-500">
            <CardHeader className="space-y-3 pb-8 text-center">
              <CardTitle className="text-2xl font-bold text-gray-900 animate-in zoom-in duration-700 delay-700">
                Login
              </CardTitle>
              <CardDescription className="text-base text-gray-600 animate-in fade-in duration-500 delay-1000">
                Sign in to access your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800 animate-in fade-in slide-in-from-top-2">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                    Email Address
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 pl-11 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 pl-11 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-12 w-full text-base font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-300 mt-6"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500">
                  Secure login powered by <span className="font-semibold text-blue-600">StockMaster</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
