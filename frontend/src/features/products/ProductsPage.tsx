import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { stockManagerApi } from "../../api/stockManagerApi";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { FormField } from "../../components/ui/FormField";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency } from "../../lib/format";
import type { Product } from "../../types/api";

const productSchema = z.object({
  supplier_id: z.string().optional(),
  sku: z.string().min(2, "SKU is required."),
  name: z.string().min(2, "Product name is required."),
  description: z.string().optional(),
  category: z.string().optional(),
  unit: z.string().min(1, "Unit is required."),
  cost_price: z.coerce.number().positive("Cost price must be greater than zero."),
  selling_price: z.coerce.number().positive("Selling price must be greater than zero."),
  reorder_level: z.coerce.number().int().min(0, "Reorder level cannot be negative."),
});

type ProductFormValues = z.infer<typeof productSchema>;

const emptyValues: ProductFormValues = {
  supplier_id: "",
  sku: "",
  name: "",
  description: "",
  category: "",
  unit: "pcs",
  cost_price: 0,
  selling_price: 0,
  reorder_level: 5,
};


export function ProductsPage() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formError, setFormError] = useState("");

  const productsQuery = useQuery({
    queryKey: ["products", session?.business.id],
    queryFn: () => stockManagerApi.listProducts(session!.access_token),
    enabled: Boolean(session),
  });
  const suppliersQuery = useQuery({
    queryKey: ["suppliers", session?.business.id],
    queryFn: () => stockManagerApi.listSuppliers(session!.access_token),
    enabled: Boolean(session),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (!selectedProduct) {
      reset(emptyValues);
      return;
    }

    reset({
      supplier_id: selectedProduct.supplier_id ?? "",
      sku: selectedProduct.sku,
      name: selectedProduct.name,
      description: selectedProduct.description ?? "",
      category: selectedProduct.category ?? "",
      unit: selectedProduct.unit,
      cost_price: Number(selectedProduct.cost_price),
      selling_price: Number(selectedProduct.selling_price),
      reorder_level: selectedProduct.reorder_level,
    });
  }, [reset, selectedProduct]);

  const createProductMutation = useMutation({
    mutationFn: (payload: ProductFormValues) =>
      stockManagerApi.createProduct(session!.access_token, {
        ...payload,
        supplier_id: payload.supplier_id || undefined,
      }),
    onSuccess: async () => {
      setFormError("");
      setSelectedProduct(null);
      reset(emptyValues);
      await queryClient.invalidateQueries({ queryKey: ["products", session?.business.id] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", session?.business.id] });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: (payload: ProductFormValues) =>
      stockManagerApi.updateProduct(session!.access_token, selectedProduct!.id, {
        ...payload,
        supplier_id: payload.supplier_id || undefined,
      }),
    onSuccess: async () => {
      setFormError("");
      setSelectedProduct(null);
      reset(emptyValues);
      await queryClient.invalidateQueries({ queryKey: ["products", session?.business.id] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard", session?.business.id] });
    },
  });

  if (!session) {
    return null;
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      setFormError("");
      if (selectedProduct) {
        await updateProductMutation.mutateAsync(values);
      } else {
        await createProductMutation.mutateAsync(values);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Unable to save the product.");
    }
  });

  const isSaving =
    isSubmitting || createProductMutation.isPending || updateProductMutation.isPending;

  if (productsQuery.isError || suppliersQuery.isError) {
    return <div className="surface error-banner">Unable to load product data right now.</div>;
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <p className="eyebrow">Products</p>
          <h1>Track what you sell</h1>
          <p className="muted-text">
            This screen uses the common “table + side form” admin pattern.
          </p>
        </div>
      </header>

      <div className="split-grid">
        <Card
          title={selectedProduct ? "Edit product" : "Add product"}
          description="Products store price, supplier, and reorder data. Actual quantity changes happen through stock movements."
        >
          <form className="stack" onSubmit={onSubmit}>
            <div className="form-grid form-grid--two">
              <FormField label="SKU" error={errors.sku?.message}>
                <input type="text" {...register("sku")} />
              </FormField>

              <FormField label="Name" error={errors.name?.message}>
                <input type="text" {...register("name")} />
              </FormField>

              <FormField label="Category" error={errors.category?.message}>
                <input type="text" {...register("category")} />
              </FormField>

              <FormField label="Unit" error={errors.unit?.message}>
                <input type="text" {...register("unit")} />
              </FormField>

              <FormField label="Supplier" error={errors.supplier_id?.message}>
                <select {...register("supplier_id")}>
                  <option value="">No supplier assigned</option>
                  {suppliersQuery.data?.map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Reorder level" error={errors.reorder_level?.message}>
                <input type="number" {...register("reorder_level")} />
              </FormField>

              <FormField label="Cost price" error={errors.cost_price?.message}>
                <input type="number" step="0.01" {...register("cost_price")} />
              </FormField>

              <FormField label="Selling price" error={errors.selling_price?.message}>
                <input type="number" step="0.01" {...register("selling_price")} />
              </FormField>
            </div>

            <FormField label="Description" error={errors.description?.message}>
              <textarea rows={4} {...register("description")} />
            </FormField>

            {formError ? <div className="error-banner">{formError}</div> : null}

            <div className="button-row">
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : selectedProduct ? "Update product" : "Create product"}
              </Button>
              {selectedProduct ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSelectedProduct(null);
                    setFormError("");
                    reset(emptyValues);
                  }}
                >
                  Clear form
                </Button>
              ) : null}
            </div>
          </form>
        </Card>

        <Card
          title="Product catalog"
          description="Select a row to edit. Low-stock items are highlighted."
        >
          {productsQuery.isLoading ? (
            <p className="muted-text">Loading products...</p>
          ) : productsQuery.data?.length ? (
            <div className="table-wrapper">
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Supplier</th>
                    <th>Stock</th>
                    <th>Prices</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {productsQuery.data.map((product) => {
                    const isLowStock =
                      product.reorder_level > 0 &&
                      product.quantity_in_stock <= product.reorder_level;

                    return (
                      <tr key={product.id} className={isLowStock ? "table-row--warning" : ""}>
                        <td>
                          <strong>{product.name}</strong>
                          <p className="muted-text">{product.category ?? "Uncategorized"}</p>
                        </td>
                        <td>{product.sku}</td>
                        <td>{product.supplier?.name ?? "Unassigned"}</td>
                        <td>
                          {product.quantity_in_stock} {product.unit}
                        </td>
                        <td>
                          <div>
                            {formatCurrency(Number(product.selling_price), session.business.currency)}
                          </div>
                          <p className="muted-text">
                            Cost{" "}
                            {formatCurrency(Number(product.cost_price), session.business.currency)}
                          </p>
                        </td>
                        <td>
                          <Button variant="ghost" onClick={() => setSelectedProduct(product)}>
                            Edit
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No products yet"
              description="Create your first product to start stock tracking."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
