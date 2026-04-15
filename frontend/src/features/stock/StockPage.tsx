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
import { formatCurrency, formatDate, titleCase } from "../../lib/format";
import type { StockMovement } from "../../types/api";

const optionalPositiveNumber = z.preprocess(
  (value) => (value === "" || value === undefined ? undefined : value),
  z.coerce.number().positive().optional(),
);

const stockMovementSchema = z
  .object({
    product_id: z.string().min(1, "Choose a product."),
    movement_type: z.enum(["restock", "sale", "adjustment"]),
    quantity: z.coerce.number().int(),
    unit_cost: optionalPositiveNumber,
    note: z.string().optional(),
  })
  .superRefine((value, ctx) => {
    if (
      (value.movement_type === "restock" || value.movement_type === "sale") &&
      value.quantity <= 0
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Restock and sale quantities must be positive.",
        path: ["quantity"],
      });
    }

    if (value.movement_type === "adjustment" && value.quantity === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Adjustment quantity cannot be zero.",
        path: ["quantity"],
      });
    }
  });

type StockMovementFormValues = z.infer<typeof stockMovementSchema>;
type StockMovementFormInput = z.input<typeof stockMovementSchema>;


function getSignedQuantity(movement: StockMovement): number {
  if (movement.movement_type === "sale") {
    return movement.quantity * -1;
  }

  return movement.quantity;
}


export function StockPage() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState("");

  const productsQuery = useQuery({
    queryKey: ["products", session?.business.id],
    queryFn: () => stockManagerApi.listProducts(session!.access_token),
    enabled: Boolean(session),
  });
  const movementsQuery = useQuery({
    queryKey: ["stock-movements", session?.business.id],
    queryFn: () => stockManagerApi.listStockMovements(session!.access_token),
    enabled: Boolean(session),
  });
  const createMovementMutation = useMutation({
    mutationFn: (payload: StockMovementFormValues) =>
      stockManagerApi.createStockMovement(session!.access_token, {
        ...payload,
        unit_cost: payload.unit_cost ?? undefined,
      }),
    onSuccess: async () => {
      setFormError("");
      reset({
        product_id: "",
        movement_type: "restock",
        quantity: 0,
        unit_cost: undefined,
        note: "",
      });
      await queryClient.invalidateQueries({ queryKey: ["stock-movements", session?.business.id] });
      await queryClient.invalidateQueries({ queryKey: ["products", session?.business.id] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", session?.business.id] });
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StockMovementFormInput, unknown, StockMovementFormValues>({
    resolver: zodResolver(stockMovementSchema),
    defaultValues: {
      product_id: "",
      movement_type: "restock",
      quantity: 0,
      unit_cost: undefined,
      note: "",
    },
  });

  const movementType = watch("movement_type");

  if (!session) {
    return null;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      setFormError("");
      await createMovementMutation.mutateAsync(values);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to record stock movement.");
    }
  });

  if (productsQuery.isError || movementsQuery.isError) {
    return <div className="surface error-banner">Unable to load stock data right now.</div>;
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Stock</p>
          <h1>Record inventory movement</h1>
          <p className="muted-text">
            Movement history updates product quantity and gives the dashboard its activity data.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <Card
          title="Create movement"
          description="Keep products immutable for stock quantity; use an audit trail instead."
        >
          {productsQuery.data?.length ? (
            <form className="stack" onSubmit={onSubmit}>
              <FormField label="Product" error={errors.product_id?.message}>
                <select {...register("product_id")}>
                  <option value="">Select a product</option>
                  {productsQuery.data.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({product.quantity_in_stock} {product.unit} on hand)
                    </option>
                  ))}
                </select>
              </FormField>

              <div className="form-grid form-grid--two">
                <FormField label="Movement type" error={errors.movement_type?.message}>
                  <select {...register("movement_type")}>
                    <option value="restock">Restock</option>
                    <option value="sale">Sale</option>
                    <option value="adjustment">Adjustment</option>
                  </select>
                </FormField>

                <FormField
                  label="Quantity"
                  error={errors.quantity?.message}
                  helper={
                    movementType === "adjustment"
                      ? "Use a negative quantity for shrinkage or damage."
                      : "Enter a positive quantity."
                  }
                >
                  <input type="number" {...register("quantity")} />
                </FormField>

                <FormField
                  label="Unit cost"
                  error={errors.unit_cost?.message}
                  helper="Mostly useful on restock events."
                >
                  <input type="number" step="0.01" {...register("unit_cost")} />
                </FormField>
              </div>

              <FormField label="Note" error={errors.note?.message}>
                <textarea rows={4} {...register("note")} />
              </FormField>

              {formError ? <div className="error-banner">{formError}</div> : null}

              <Button type="submit" disabled={isSubmitting || createMovementMutation.isPending}>
                {isSubmitting || createMovementMutation.isPending
                  ? "Recording..."
                  : "Record movement"}
              </Button>
            </form>
          ) : (
            <EmptyState
              title="No products available"
              description="Create a product before recording stock changes."
            />
          )}
        </Card>

        <Card
          title="Movement history"
          description="This table is your stock audit trail."
        >
          {movementsQuery.isLoading ? (
            <p className="muted-text">Loading stock history...</p>
          ) : movementsQuery.data?.length ? (
            <div className="table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Unit cost</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {movementsQuery.data.map((movement) => (
                    <tr key={movement.id}>
                      <td>{formatDate(movement.created_at)}</td>
                      <td>{movement.product_name}</td>
                      <td>
                        <span className={`status-chip status-chip--${movement.movement_type}`}>
                          {titleCase(movement.movement_type)}
                        </span>
                      </td>
                      <td>{getSignedQuantity(movement)}</td>
                      <td>
                        {movement.unit_cost
                          ? formatCurrency(Number(movement.unit_cost), session.business.currency)
                          : "N/A"}
                      </td>
                      <td>{movement.note ?? "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No stock movement yet"
              description="Your audit trail will appear here once you record restocks, sales, or adjustments."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
