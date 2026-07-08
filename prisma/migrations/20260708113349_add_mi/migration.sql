-- CreateEnum
CREATE TYPE "MiStatus" AS ENUM ('DRAFT', 'ISSUED');

-- CreateTable
CREATE TABLE "mis" (
    "id" UUID NOT NULL,
    "mi_number" TEXT NOT NULL,
    "indent_id" UUID,
    "issued_by_user_id" UUID NOT NULL,
    "status" "MiStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mi_items" (
    "id" UUID NOT NULL,
    "mi_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "quantity" DECIMAL(14,2) NOT NULL,

    CONSTRAINT "mi_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mis_mi_number_key" ON "mis"("mi_number");

-- CreateIndex
CREATE INDEX "mis_status_idx" ON "mis"("status");

-- CreateIndex
CREATE INDEX "mis_indent_id_idx" ON "mis"("indent_id");

-- CreateIndex
CREATE INDEX "mi_items_mi_id_idx" ON "mi_items"("mi_id");

-- CreateIndex
CREATE INDEX "mi_items_item_id_idx" ON "mi_items"("item_id");

-- AddForeignKey
ALTER TABLE "mis" ADD CONSTRAINT "mis_indent_id_fkey" FOREIGN KEY ("indent_id") REFERENCES "indents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mi_items" ADD CONSTRAINT "mi_items_mi_id_fkey" FOREIGN KEY ("mi_id") REFERENCES "mis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mi_items" ADD CONSTRAINT "mi_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
