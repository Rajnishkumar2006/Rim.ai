import { SignUp } from '@clerk/nextjs';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-background via-muted/20 to-background p-4">
      <Link href="/" className="flex items-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-rim-500/25">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <span className="text-2xl font-bold gradient-text">RIM AI</span>
      </Link>
      
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-muted-foreground mt-1">Start your free trial today</p>
        </div>
        <div className="rounded-2xl border bg-card p-2">
          <SignUp
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'bg-transparent shadow-none border-none p-0',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                socialButtonsBlockButton: 'border border-input bg-background hover:bg-accent rounded-xl h-10',
                formFieldInput: 'border border-input bg-background rounded-xl h-10',
                formFieldLabel: 'text-sm font-medium',
                formButtonPrimary: 'bg-rim-500 hover:bg-rim-600 text-white rounded-xl h-10',
                footerActionLink: 'text-rim-500 hover:text-rim-600',
              },
            }}
            redirectUrl="/dashboard/onboarding"
            signInUrl="/auth/sign-in"
          />
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link href="/auth/sign-in" className="text-rim-500 hover:text-rim-600 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
