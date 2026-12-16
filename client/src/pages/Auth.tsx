import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useTitle } from "@/lib/useTitle";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "@/lib/auth";
import { EMAIL_RE } from "@/lib/format";
import { Button, Logo, PasswordField, TextField } from "@/components/ui";
import { CodeThumb } from "@/components/CodeThumb";

const SNIPPET = `export async function retry<T>(
  task: () => Promise<T>,
  { attempts, baseDelay }: RetryOptions,
) {
  for (let i = 0; i < attempts; i++) {
    try {
      return await task();
    } catch (error) {
      await sleep(jitter(baseDelay * 2 ** i));
    }
  }
}`;

/** The right half of the auth pages: a still life of a room, so people see what they're signing in to. */
function AuthVisual() {
  return (
    <div
      aria-hidden="true"
      className="rounded-hero ring-line relative h-full overflow-hidden bg-[#071216] ring-1"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(60,140,170,.30),transparent_55%),radial-gradient(circle_at_15%_85%,rgba(255,138,92,.16),transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(231,239,243,.08)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] [background-size:22px_22px]" />

      <div className="absolute top-[13%] left-1/2 w-[min(560px,82%)] -translate-x-1/2 rotate-[-2deg]">
        <div className="edge sheen rounded-panel overflow-hidden shadow-[0_60px_120px_-40px_rgba(40,129,159,.6)] [--edge-fill:#081418]">
          <div className="border-line/70 flex items-center gap-2 border-b px-4 py-3">
            <span className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <i key={i} className="bg-line-strong size-2.5 rounded-full" />
              ))}
            </span>
            <span className="text-ink-2 ml-2 font-mono text-xs">retry.ts</span>
            <span className="ml-auto flex -space-x-1">
              {["#ff8a5c", "#f2c14e", "#9fe3c9"].map((c) => (
                <i
                  key={c}
                  className="size-5 rounded-full ring-2 ring-[#081418]"
                  style={{ background: c }}
                />
              ))}
            </span>
          </div>
          <CodeThumb
            code={SNIPPET}
            lines={12}
            className="px-2 py-4 text-[12.5px]"
            cursor={{ line: 9, name: "mara", color: "#ff8a5c" }}
          />
        </div>
      </div>

      <div className="absolute top-[58%] right-[7%] w-64 rotate-[3deg] [animation:drift-b_17s_ease-in-out_infinite]">
        <div className="edge rounded-panel p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] [--edge-fill:#0d1c21]">
          <p className="text-muted mb-1 flex items-center gap-2 text-sm">
            <i className="bg-mint size-2 rounded-full" />
            ines on line 9
          </p>
          <p className="text-[15px]">Cap this at 30 seconds?</p>
        </div>
      </div>

      <div className="absolute top-[66%] left-[8%] w-60 -rotate-[2deg] [animation:drift-a_19s_ease-in-out_infinite]">
        <div className="edge rounded-panel p-4 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)] [--edge-fill:#0d1c21]">
          <p className="text-[15px]">
            <span className="text-sun font-semibold">theo</span> Adding a cap
            now.
          </p>
          <p className="mt-2 text-[15px]">
            <span className="text-spark font-semibold">mara</span> 30 seconds
            sounds right.
          </p>
        </div>
      </div>

      {/* <p className="absolute inset-x-0 bottom-9 px-10 text-center font-display text-3xl leading-tight font-semibold tracking-[-0.03em] text-ink">
        Write, discuss and improve<br />code together.
      </p> */}
    </div>
  );
}

function AuthFrame({
  title,
  sub,
  switchTo,
  children,
}: {
  title: string;
  sub: ReactNode;
  switchTo: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex min-h-dvh flex-col px-4 sm:px-10 xl:px-16">
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <Logo />
          {switchTo}
        </header>
        <main className="flex flex-1 items-center pt-6 pb-16">
          <section
            aria-labelledby="auth-title"
            className="animate-rise w-full max-w-[480px] lg:mx-auto"
          >
            <h1
              id="auth-title"
              className="ink-fade font-display text-5xl leading-[0.95] font-bold tracking-[-0.045em] sm:text-6xl"
            >
              {title}
            </h1>
            <p className="text-ink-2 mt-4 mb-9 max-w-[34em] text-lg">{sub}</p>
            {children}
          </section>
        </main>
      </div>
      <div className="sticky top-0 hidden h-dvh p-3 lg:block">
        <AuthVisual />
      </div>
    </div>
  );
}

const nextFrom = (params: URLSearchParams) => {
  const n = params.get("next");
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
};

export function Login() {
  useTitle("Log in");
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to={nextFrom(params)} replace />;

  const emailErr = !email.trim()
    ? "Enter your email."
    : !EMAIL_RE.test(email.trim())
      ? "That doesn’t look like an email address."
      : "";
  const passErr = !password ? "Enter your password." : "";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setError("");
    if (emailErr || passErr) return;
    setBusy(true);
    try {
      await login(email.trim(), password, remember);
      navigate(nextFrom(params), { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Welcome back"
      sub="Log in to get back to your rooms and the reviews waiting for you."
      switchTo={
        <Link
          to={`/register${params.toString() ? `?${params}` : ""}`}
          className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          New here? Create an account
        </Link>
      }
    >
      <form
        onSubmit={submit}
        noValidate
        className="flex max-w-[480px] flex-col gap-5"
      >
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={tried ? emailErr : ""}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={tried ? passErr : ""}
        />
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="accent-primary size-5"
          />
          Keep me logged in on this device
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-control bg-tint-danger text-danger px-4 py-3"
          >
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {busy ? "Logging in" : "Log in"}
        </Button>
        <p className="text-muted text-sm">
          Demo account: sam@codecollab.dev with any password of 8 or more
          characters.
        </p>
      </form>
    </AuthFrame>
  );
}

export function Register() {
  useTitle("Create an account");
  const { user, register } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [f, setF] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (user) return <Navigate to={nextFrom(params)} replace />;

  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) =>
    setF({ ...f, [k]: e.target.value });
  const errs = {
    username: !f.username.trim()
      ? "Choose a username."
      : !/^[a-z0-9._-]{3,24}$/i.test(f.username.trim())
        ? "Use 3 to 24 letters, numbers, dots, dashes or underscores."
        : "",
    email: !f.email.trim()
      ? "Enter your email."
      : !EMAIL_RE.test(f.email.trim())
        ? "That doesn’t look like an email address."
        : "",
    password:
      f.password.length < 8
        ? "Use 8 or more characters."
        : !/\d/.test(f.password)
          ? "Add at least one number."
          : "",
    confirm: f.confirm !== f.password ? "The two passwords don’t match." : "",
  };
  const invalid = Object.values(errs).some(Boolean);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setError("");
    if (invalid) return;
    setBusy(true);
    try {
      await register(f.username.trim(), f.email.trim(), f.password);
      navigate(nextFrom(params), { replace: true });
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <AuthFrame
      title="Create an account"
      sub="Then create a room, or accept an invitation a teammate sent you."
      switchTo={
        <Link
          to={`/login${params.toString() ? `?${params}` : ""}`}
          className="flex min-h-11 items-center font-semibold underline-offset-4 hover:underline"
        >
          Have an account? Log in
        </Link>
      }
    >
      <form
        onSubmit={submit}
        noValidate
        className="flex max-w-[480px] flex-col gap-5"
      >
        <TextField
          label="Username"
          autoComplete="username"
          value={f.username}
          onChange={set("username")}
          error={tried ? errs.username : ""}
          hint="Teammates see this next to your cursor and comments."
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={f.email}
          onChange={set("email")}
          error={tried ? errs.email : ""}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={f.password}
          onChange={set("password")}
          error={tried ? errs.password : ""}
          hint="8 or more characters, with at least one number."
        />
        <PasswordField
          label="Type the password again"
          autoComplete="new-password"
          value={f.confirm}
          onChange={set("confirm")}
          error={tried ? errs.confirm : ""}
        />
        {error && (
          <p
            role="alert"
            className="rounded-control bg-tint-danger text-danger px-4 py-3"
          >
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {busy ? "Creating your account" : "Create account"}
        </Button>
      </form>
    </AuthFrame>
  );
}
