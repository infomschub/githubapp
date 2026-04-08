-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "fbAdAccountId" TEXT,
    "fbAccessToken" TEXT,
    "ghlLocationId" TEXT,
    "ghlApiKey" TEXT,
    "shareToken" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "MetricSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "clientId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "adSpend" REAL NOT NULL DEFAULT 0,
    "adLeads" INTEGER NOT NULL DEFAULT 0,
    "ghlLeads" INTEGER NOT NULL DEFAULT 0,
    "ghlBookedAppointments" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MetricSnapshot_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Client_shareToken_key" ON "Client"("shareToken");

-- CreateIndex
CREATE INDEX "MetricSnapshot_clientId_date_idx" ON "MetricSnapshot"("clientId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "MetricSnapshot_clientId_date_key" ON "MetricSnapshot"("clientId", "date");
