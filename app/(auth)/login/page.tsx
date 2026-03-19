import React from 'react';
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout';
import { AuthCard } from '@/components/auth/AuthCard';
import { LoginClient } from './LoginClient';
import { SocialAuthButtons } from '@/components/auth/SocialAuthButtons';

const LOGIN_BANNER_IMAGE_URL = '/background-primary.webp';

export default function LogInPage() {
  return (
    <AuthSplitLayout bannerImageUrl={LOGIN_BANNER_IMAGE_URL}>
      <AuthCard
        title='Welcome Back'
        description='Please enter credentials to access account.'
      >
        <LoginClient />
        <SocialAuthButtons />
      </AuthCard>
    </AuthSplitLayout>
  );
}
