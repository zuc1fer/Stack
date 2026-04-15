import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import { Button } from "../../components/ui/Button";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../hooks/useAuth";

const registerSchema = z.object({
  business: z.object({
    name: z.string().min(2, "Business name is required."),
    slug: z
      .string()
      .min(2, "Slug is required.")
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only."),
    industry: z.string().optional(),
    email: z.string().email("Enter a valid business email.").or(z.literal("")),
    phone: z.string().optional(),
    currency: z.string().min(3).max(8),
  }),
  owner: z.object({
    full_name: z.string().min(2, "Owner name is required."),
    email: z.string().email("Enter a valid owner email."),
    password: z.string().min(8, "Password must be at least 8 characters."),
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;


export function RegisterBusinessPage() {
  const navigate = useNavigate();
  const { register: registerBusiness } = useAuth();
  const [formError, setFormError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      business: {
        name: "",
        slug: "",
        industry: "Retail",
        email: "",
        phone: "",
        currency: "USD",
      },
      owner: {
        full_name: "",
        email: "",
        password: "",
      },
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      setFormError("");
      await registerBusiness({
        business: {
          ...values.business,
          email: values.business.email || undefined,
          industry: values.business.industry || undefined,
          phone: values.business.phone || undefined,
        },
        owner: values.owner,
      });
      navigate("/");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to register the business.");
    }
  });

  return (
    <main className="auth-page">
      <div className="auth-layout auth-layout--wide">
        <section className="surface auth-hero">
          <p className="eyebrow">Setup Flow</p>
          <h1>Create a business first, then the rest of the app becomes tenant-aware.</h1>
          <p>
            This mirrors a common B2B SaaS pattern: one business owns its users,
            products, suppliers, and stock history.
          </p>
        </section>

        <section className="surface auth-card">
          <div className="card-header">
            <div>
              <p className="eyebrow">Register business</p>
              <h2>Create your workspace</h2>
              <p className="muted-text">
                Choose a slug like <code>acme-store</code>; it becomes your business
                identifier.
              </p>
            </div>
          </div>

          <form className="stack" onSubmit={onSubmit}>
            <div className="form-grid form-grid--two">
              <FormField label="Business name" error={errors.business?.name?.message}>
                <input type="text" placeholder="Acme Store" {...register("business.name")} />
              </FormField>

              <FormField label="Slug" error={errors.business?.slug?.message}>
                <input type="text" placeholder="acme-store" {...register("business.slug")} />
              </FormField>

              <FormField label="Industry" error={errors.business?.industry?.message}>
                <input type="text" placeholder="Retail" {...register("business.industry")} />
              </FormField>

              <FormField label="Currency" error={errors.business?.currency?.message}>
                <input type="text" placeholder="USD" {...register("business.currency")} />
              </FormField>

              <FormField label="Business email" error={errors.business?.email?.message}>
                <input
                  type="email"
                  placeholder="hello@acme-retail.dev"
                  {...register("business.email")}
                />
              </FormField>

              <FormField label="Phone" error={errors.business?.phone?.message}>
                <input type="tel" placeholder="+1 555 0100" {...register("business.phone")} />
              </FormField>
            </div>

            <div className="section-divider" />

            <div className="form-grid form-grid--two">
              <FormField label="Owner name" error={errors.owner?.full_name?.message}>
                <input type="text" placeholder="Jane Doe" {...register("owner.full_name")} />
              </FormField>

              <FormField label="Owner email" error={errors.owner?.email?.message}>
                <input
                  type="email"
                  placeholder="jane@acme-retail.dev"
                  {...register("owner.email")}
                />
              </FormField>

              <FormField label="Password" error={errors.owner?.password?.message}>
                <input
                  type="password"
                  placeholder="At least 8 characters"
                  {...register("owner.password")}
                />
              </FormField>
            </div>

            {formError ? <div className="error-banner">{formError}</div> : null}

            <Button type="submit" fullWidth disabled={isSubmitting}>
              {isSubmitting ? "Creating workspace..." : "Create business"}
            </Button>
          </form>

          <p className="auth-footnote">
            Already registered? <Link to="/login">Go to login</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
