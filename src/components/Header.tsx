import Link from "next/link";
import { getSession } from "@/lib/session";
import { SignOutButton } from "@/components/SignOutButton";
import { HeaderMenu } from "@/components/HeaderMenu";
import { GreenVaultWordmark } from "@/components/GreenVaultWordmark";

export async function Header() {
  const session = await getSession();
  const user = session?.user;
  const isOwner = user?.role === "OWNER";
  const signedIn = Boolean(user);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <HeaderMenu className="md:hidden">
          <NavLinks isOwner={isOwner} signedIn={signedIn} />
        </HeaderMenu>
        <Link href="/" className="site-header-mark" aria-label="Green Vault home">
          <GreenVaultWordmark size="header" />
        </Link>
        <nav className="site-header-nav" aria-label="Main">
          <NavLinks isOwner={isOwner} signedIn={signedIn} />
        </nav>
      </div>
    </header>
  );
}

function NavLinks({
  isOwner,
  signedIn,
}: {
  isOwner: boolean;
  signedIn: boolean;
}) {
  return (
    <>
      <Link href="/" className="bubble-nav">
        Home
      </Link>
      <Link href="/reviews" className="bubble-nav">
        The Vault
      </Link>
      <Link href="/portal/submit" className="bubble-nav">
        Add a review
      </Link>
      {signedIn ? (
        <Link href="/portal" className="bubble-nav">
          My portal
        </Link>
      ) : (
        <Link href="/affiliate" className="bubble-nav">
          Sign up
        </Link>
      )}
      {isOwner ? (
        <>
          <Link href="/moderation" className="bubble-nav">
            Moderation
          </Link>
          <Link href="/portal/admin" className="bubble-nav">
            Admin
          </Link>
        </>
      ) : null}
      {signedIn ? (
        <SignOutButton className="bubble-nav bg-transparent p-0 text-left" />
      ) : (
        <Link href="/login" className="bubble-nav">
          Sign in
        </Link>
      )}
    </>
  );
}
