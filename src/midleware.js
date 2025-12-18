import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;

    if (req.nextUrl.pathname.startsWith("/admin")) {
      if (token?.role !== "admin") {
        return Response.redirect(new URL("/login", req.url));
      }
    }

    if (req.nextUrl.pathname.startsWith("/petugas")) {
      if (token?.role !== "petugas") {
        return Response.redirect(new URL("/login", req.url));
      }
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/petugas/:path*"],
};
