/*
  Warnings:

  - Added the required column `metadata` to the `ProductCategory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProductCategory" ADD COLUMN     "metadata" TEXT NOT NULL;
