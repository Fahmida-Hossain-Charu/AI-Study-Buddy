"use client";

import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 to-pink-950 flex items-center justify-center">
      <SignIn routing="hash" />
    </div>
  );
}
