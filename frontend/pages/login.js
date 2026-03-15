import Link from "next/link";
import { useRouter } from "next/router";
import AuthForm from "../components/AuthForm";
import api, { setSession } from "../services/api";

export default function LoginPage() {
  const router = useRouter();

  async function handleLogin(form) {
    const response = await api.post("/auth/login", {
      login: form.login,
      password: form.password,
    });

    setSession(response.data.token, response.data.user);
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <AuthForm
        title="Association Login"
        subtitle="Each member signs in with the login created by the teacher."
        submitLabel="Login"
        onSubmit={handleLogin}
        fields={[
          {
            name: "login",
            label: "Login",
            type: "text",
            placeholder: "prof.hatem or sara.hifdh",
            autoComplete: "username",
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            placeholder: "Enter your password",
            autoComplete: "current-password",
          },
        ]}
        footer={
          <span>
            Student accounts are created by the teacher. Teacher without access?{" "}
            <Link href="/register" className="text-accent">
              Create teacher account
            </Link>
          </span>
        }
      />
    </div>
  );
}
