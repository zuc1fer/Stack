import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;


export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "owner@demoretail.dev",
      password: "password123",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      setFormError("");
      await login(values);
      navigate("/");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to sign in.");
    }
  });

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="surface auth-hero">
          <p className="eyebrow">Typical Tutorial Project</p>
          <h1>Learn a real React + FastAPI workflow through inventory management.</h1>
          <p>
            The app walks through a common business SaaS shape: register a company, sign
            in, manage suppliers and products, then record stock movement and dashboard
            insights.
          </p>
          <ul className="feature-list">
            <li>React Router for page structure</li>
            <li>React Query for fetching and cache invalidation</li>
            <li>React Hook Form + Zod for forms</li>
            <li>FastAPI + SQLAlchemy + PostgreSQL on the backend</li>
          </ul>
        </section>

        <section className="surface auth-card">
          <div className="card-header">
            <div>
              <p className="eyebrow">Welcome back</p>
              <h2>Sign in</h2>
              <p className="muted-text">
                Use the seeded demo account or create your own business.
              </p>
            </div>
          </div>

          <form className="stack" onSubmit={onSubmit}>
            <FormField label="Email" error={errors.email?.message}>
              <input type="email" {...register("email")} />
            </FormField>

            <FormField label="Password" error={errors.password?.message}>
              <input type="password" {...register("password")} />
            </FormField>

            {formError ? <div className="error-banner">{formError}</div> : null}

            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="auth-footnote">
            Need a business first? <Link to="/register">Register here</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
