BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[Logs] (
    [id] INT NOT NULL IDENTITY(1,1),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Logs_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [message] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Logs_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Business] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [Business_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Warehouse] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [metadata] NVARCHAR(1000) NOT NULL,
    [businessId] INT NOT NULL,
    CONSTRAINT [Warehouse_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ProductSubCategory] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [categoryId] INT NOT NULL,
    CONSTRAINT [ProductSubCategory_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[ProductCategory] (
    [id] INT NOT NULL IDENTITY(1,1),
    [name] NVARCHAR(1000) NOT NULL,
    [metadata] NVARCHAR(1000) NOT NULL,
    [warehouseId] INT NOT NULL,
    CONSTRAINT [ProductCategory_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Product] (
    [id] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000) NOT NULL,
    [barcode] NVARCHAR(1000),
    [imageUrl] NVARCHAR(1000),
    [categoryId] INT NOT NULL,
    CONSTRAINT [Product_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Date] (
    [id] INT NOT NULL IDENTITY(1,1),
    [date] DATETIME2 NOT NULL,
    CONSTRAINT [Date_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Price] (
    [productId] NVARCHAR(1000) NOT NULL,
    [price] FLOAT(53) NOT NULL,
    [offerPrice] FLOAT(53),
    [dateId] INT NOT NULL,
    CONSTRAINT [Price_pkey] PRIMARY KEY CLUSTERED ([productId],[dateId])
);

-- CreateTable
CREATE TABLE [dbo].[Stock] (
    [productId] NVARCHAR(1000) NOT NULL,
    [dateId] INT NOT NULL,
    [stock] INT NOT NULL,
    CONSTRAINT [Stock_pkey] PRIMARY KEY CLUSTERED ([productId],[dateId])
);

-- AddForeignKey
ALTER TABLE [dbo].[Warehouse] ADD CONSTRAINT [Warehouse_businessId_fkey] FOREIGN KEY ([businessId]) REFERENCES [dbo].[Business]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ProductSubCategory] ADD CONSTRAINT [ProductSubCategory_categoryId_fkey] FOREIGN KEY ([categoryId]) REFERENCES [dbo].[ProductCategory]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ProductCategory] ADD CONSTRAINT [ProductCategory_warehouseId_fkey] FOREIGN KEY ([warehouseId]) REFERENCES [dbo].[Warehouse]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Product] ADD CONSTRAINT [Product_categoryId_fkey] FOREIGN KEY ([categoryId]) REFERENCES [dbo].[ProductCategory]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Price] ADD CONSTRAINT [Price_productId_fkey] FOREIGN KEY ([productId]) REFERENCES [dbo].[Product]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Price] ADD CONSTRAINT [Price_dateId_fkey] FOREIGN KEY ([dateId]) REFERENCES [dbo].[Date]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Stock] ADD CONSTRAINT [Stock_productId_fkey] FOREIGN KEY ([productId]) REFERENCES [dbo].[Product]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Stock] ADD CONSTRAINT [Stock_dateId_fkey] FOREIGN KEY ([dateId]) REFERENCES [dbo].[Date]([id]) ON DELETE NO ACTION ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
