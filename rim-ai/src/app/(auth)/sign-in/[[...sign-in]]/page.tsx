import { SignIn } from '@clerk/nextjs';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function SignInPage() {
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
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground mt-1">Sign in to access your AI workspace</p>
        </div>
        <div className="rounded-2xl border bg-card p-2">
          <SignIn
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'bg-transparent shadow-none border-none p-0',
                headerTitle: 'hidden',
                headerSubtitle: 'hidden',
                socialButtonsBlockButton: 'border border-input bg-background hover:bg-accent rounded-xl h-10',
                socialButtonsBlockButtonText: 'text-sm font-medium',
                dividerLine: 'bg-border',
                dividerText: 'text-muted-foreground text-xs',
                formFieldInput: 'border border-input bg-background rounded-xl h-10',
                formFieldLabel: 'text-sm font-medium',
                formButtonPrimary: 'bg-rim-500 hover:bg-rim-600 text-white rounded-xl h-10',
                footerActionLink: 'text-rim-500 hover:text-rim-600',
                identityPreviewText: 'text-sm',
                identityPreviewEditButton: 'text-rim-500 text-sm',
              },
            }}
            redirectUrl="/dashboard/chat"
            signUpUrl="/auth/sign-up"
          />
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/auth/sign-up" className="text-rim-500 hover:text-rim-600 font-medium">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  );
}
