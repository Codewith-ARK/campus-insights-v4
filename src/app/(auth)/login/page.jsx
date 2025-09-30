import Login from '@/components/auth/Login';
import Image from 'next/image';
import { getPlaceholderImage } from '@/lib/placeholder-images';

export default function LoginPage() {
  const loginImage = getPlaceholderImage('login-background');
  return (
    <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-2 xl:min-h-screen">
      <div className="flex items-center justify-center py-12">
        <Login />
      </div>
      <div className="hidden bg-muted lg:block">
        {loginImage && (
          <Image
            src={loginImage.src}
            alt={loginImage.alt}
            data-ai-hint={loginImage.hint}
            width={loginImage.width}
            height={loginImage.height}
            className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            priority
          />
        )}
      </div>
    </div>
  );
}
