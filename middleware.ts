import { authMiddleware } from '@clerk/nextjs'

export default authMiddleware({
  publicRoutes: ['/'],
})

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
}
const clerkSecret = process.env.CLERK_SECRET_KEY;

if (!clerkSecret) {
  throw new Error('CLERK_SECRET_KEY is not set');
}

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!clerkPublishableKey) {
  throw new Error('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is not set');
}

