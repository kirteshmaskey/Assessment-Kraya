-- CreateEnum
CREATE TYPE "IndentStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "indents" (
    "id" UUID NOT NULL,
    "indent_number" TEXT NOT NULL,
    "company_id" UUID,
    "created_by_user_id" UUID NOT NULL,
    "status" "IndentStatus" NOT NULL DEFAULT 'DRAFT',
    "remarks" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "indents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "indent_items" (
    "id" UUID NOT NULL,
    "indent_id" UUID NOT NULL,
    "item_id" UUID NOT NULL,
    "quantity" DECIMAL(14,2) NOT NULL,
    "remarks" TEXT,

    CONSTRAINT "indent_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "indents_indent_number_key" ON "indents"("indent_number");

-- CreateIndex
CREATE INDEX "indents_company_id_idx" ON "indents"("company_id");

-- CreateIndex
CREATE INDEX "indents_status_idx" ON "indents"("status");

-- CreateIndex
CREATE INDEX "indent_items_indent_id_idx" ON "indent_items"("indent_id");

-- CreateIndex
CREATE INDEX "indent_items_item_id_idx" ON "indent_items"("item_id");

-- AddForeignKey
ALTER TABLE "indent_items" ADD CONSTRAINT "indent_items_indent_id_fkey" FOREIGN KEY ("indent_id") REFERENCES "indents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "indent_items" ADD CONSTRAINT "indent_items_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
