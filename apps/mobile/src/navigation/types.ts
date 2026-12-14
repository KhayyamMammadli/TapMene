export type AppMode = 'buyer' | 'seller';

export type AuthStackParamList = {
  SplashAnimation: undefined;
  Onboarding: undefined;
  HowItWorks: undefined;
  ModeSelect: undefined;
  SignIn: { mode: AppMode };
  EmailEntry: { mode: AppMode };
  Otp: { mode: AppMode; email: string; sentAt: number };
  AuthComplete: { mode: AppMode };
  RequestCreate: { mode: 'buyer' };
  RequestDetail: { mode: AppMode; requestId: string };
  OfferCreate: { requestId: string };
  Conversation: { conversationId: string; mode: AppMode };
  ProfileComplete: { mode: AppMode };
};
