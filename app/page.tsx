"use client";
import React from "react";
import { useUser, SignInButton } from '@clerk/nextjs';

export default function HomePage() {
  const { isLoaded, isSignedIn } = useUser();
  if (!isLoaded) return <div className="min-h-screen bg-gradient-to-br from-purple-950 to-pink-950 flex items-center justify-center text-white">Loading...</div>;
  if (isSignedIn) {
    if (typeof window !== 'undefined') window.location.href = '/dashboard';
    return null;
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 to-pink-950 flex flex-col items-center justify-center">
      <h1 className="text-4xl font-bold text-white mb-4">🎤 AI STUDY BUDDY — ARIRANG MODE 🔥</h1>
      <p className="text-purple-200 mb-8">Sign in to start your study journey</p>
      <SignInButton mode="modal">
        <button className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold">Continue with Google</button>
      </SignInButton>
    </div>
  );
}
