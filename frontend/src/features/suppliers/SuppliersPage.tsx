import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { stockManagerApi } from "../../api/stockManagerApi";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../hooks/useAuth";

const supplierSchema = z.object({
  name: z.string().min(2, "Supplier name is required."),
  contact_name: z.string().optional(),
  email: z.string().email("Enter a valid email address.").or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;


export function SuppliersPage() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState("");
  const suppliersQuery = useQuery({
    queryKey: ["suppliers", session?.business.id],
    queryFn: () => stockManagerApi.listSuppliers(session!.access_token),
    enabled: Boolean(session),
  });
  const createSupplierMutation = useMutation({
    mutationFn: (payload: SupplierFormValues) =>
      stockManagerApi.createSupplier(session!.access_token, {
        ...payload,
        email: payload.email || undefined,
      }),
    onSuccess: async () => {
      setFormError("");
      reset();
      await queryClient.invalidateQueries({ queryKey: ["suppliers", session?.business.id] });
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      contact_name: "",
      email: "",
      phone: "",
      address: "",
      notes: "",
    },
  });

  if (!session) {
    return null;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      setFormError("");
      await createSupplierMutation.mutateAsync(values);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save supplier.");
    }
  });

  if (suppliersQuery.isError) {
    return <div className="surface error-banner">Unable to load supplier data right now.</div>;
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Suppliers</p>
          <h1>Manage supplier relationships</h1>
          <p className="muted-text">
            Keeping suppliers separate from products is a common relational modeling pattern.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <Card
          title="Add supplier"
          description="Suppliers can be linked to multiple products."
        >
          <form className="stack" onSubmit={onSubmit}>
            <div className="form-grid form-grid--two">
              <FormField label="Supplier name" error={errors.name?.message}>
                <input type="text" {...register("name")} />
              </FormField>

              <FormField label="Contact name" error={errors.contact_name?.message}>
                <input type="text" {...register("contact_name")} />
              </FormField>

              <FormField label="Email" error={errors.email?.message}>
                <input type="email" {...register("email")} />
              </FormField>

              <FormField label="Phone" error={errors.phone?.message}>
                <input type="tel" {...register("phone")} />
              </FormField>
            </div>

            <FormField label="Address" error={errors.address?.message}>
              <textarea rows={3} {...register("address")} />
            </FormField>

            <FormField label="Notes" error={errors.notes?.message}>
              <textarea rows={4} {...register("notes")} />
            </FormField>

            {formError ? <div className="error-banner">{formError}</div> : null}

            <Button type="submit" disabled={isSubmitting || createSupplierMutation.isPending}>
              {isSubmitting || createSupplierMutation.isPending ? "Saving..." : "Create supplier"}
            </Button>
          </form>
        </Card>

        <Card title="Supplier directory" description="Use this as a reference when creating products.">
          {suppliersQuery.isLoading ? (
            <p className="muted-text">Loading suppliers...</p>
          ) : suppliersQuery.data?.length ? (
            <div className="table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliersQuery.data.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>
                        <strong>{supplier.name}</strong>
                        <p className="muted-text">{supplier.notes ?? "No notes yet"}</p>
                      </td>
                      <td>{supplier.contact_name ?? "Not set"}</td>
                      <td>{supplier.email ?? "Not set"}</td>
                      <td>{supplier.phone ?? "Not set"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No suppliers yet"
              description="Create a supplier before assigning one to a product."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
