import Link from "next/link";
import { useRouter } from "next/router";
import AuthForm from "../components/AuthForm";
import api, { setSession } from "../services/api";

export default function RegisterPage() {
  const router = useRouter();

  async function handleRegister(form) {
    const response = await api.post("/auth/register", {
      name: form.name,
      login: form.login,
      password: form.password,
    });
    setSession(response.data.token, response.data.user);
    router.push("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <AuthForm
        title="Create teacher account"
        subtitle="Teachers create groups, student logins, and weekly competition from the dashboard."
        submitLabel="Create account"
        onSubmit={handleRegister}
        fields={[
          {
            name: "name",
            label: "Teacher name",
            type: "text",
            placeholder: "Prof Hatem",
            autoComplete: "name",
          },
          {
            name: "login",
            label: "Login",
            type: "text",
            placeholder: "prof.hatem",
            autoComplete: "username",
          },
          {
            name: "password",
            label: "Password",
            type: "password",
            placeholder: "Choose a secure password",
            autoComplete: "new-password",
          },
        ]}
        footer={
          <span>
            Already have access?{" "}
            <Link href="/login" className="text-accent">
              Login
            </Link>
          </span>
        }
      />
    </div>
  );
}
