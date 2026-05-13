"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { getProfile } from "@/lib/api";
import "./dashboard.css";

interface UserProfile {
  name: string;
  email: string;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    
    if (!token) {
      router.replace("/login");
    } else {
      setIsAuthenticated(true);
      loadProfile();
    }
  }, [router]);

  const loadProfile = async () => {
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      console.error("Failed to load profile", err);
    }
  };

  if (!isAuthenticated) {
    return <div className="loading-overlay">Loading...</div>;
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <header className="dashboard-header">
          {profile && (
            <div className="profile-section">
              <div className="profile-avatar">
                {getInitials(profile.name)}
              </div>
              <div className="profile-info">
                <div className="profile-name">{profile.name}</div>
                <div className="profile-email">{profile.email}</div>
              </div>
            </div>
          )}
        </header>
        <main className="dashboard-content fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
