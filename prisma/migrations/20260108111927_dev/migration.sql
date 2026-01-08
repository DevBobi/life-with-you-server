-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "clerkId" TEXT NOT NULL,
    "email" TEXT,
    "firstName" TEXT,
    "lastName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelationshipProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RelationshipProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OnboardingAnswers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userAge" INTEGER,
    "partnerAge" INTEGER,
    "userPersonality" TEXT,
    "partnerPersonality" TEXT,
    "currentCityType" TEXT,
    "homeLocation" TEXT,
    "relationshipStatus" TEXT,
    "beenTogetherDuration" TEXT,
    "conflictResolution" TEXT,
    "weddingPreference" TEXT,
    "weddingLocation" TEXT,
    "travelDestinations" TEXT[],
    "sharedHobbies" TEXT[],
    "cuisines" TEXT[],
    "holidays" TEXT[],
    "userFamilyCloseness" TEXT,
    "partnerFamilyCloseness" TEXT,
    "childrenAmount" TEXT,
    "dreamLifestyle" TEXT,
    "userProfession" TEXT,
    "partnerProfession" TEXT,
    "pets" TEXT,
    "selectedMilestones" TEXT[],
    "isComplete" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnboardingAnswers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedPhoto" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "azureUrl" TEXT NOT NULL,
    "azureBlobName" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedMoment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "momentIndex" INTEGER NOT NULL,
    "caption" TEXT NOT NULL,
    "imagePrompt" TEXT NOT NULL,
    "imageUrl" TEXT,
    "azureBlobName" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneratedMoment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserProfile_clerkId_key" ON "UserProfile"("clerkId");

-- CreateIndex
CREATE INDEX "UserProfile_clerkId_idx" ON "UserProfile"("clerkId");

-- CreateIndex
CREATE UNIQUE INDEX "RelationshipProfile_userId_key" ON "RelationshipProfile"("userId");

-- CreateIndex
CREATE INDEX "RelationshipProfile_userId_idx" ON "RelationshipProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "OnboardingAnswers_userId_key" ON "OnboardingAnswers"("userId");

-- CreateIndex
CREATE INDEX "OnboardingAnswers_userId_idx" ON "OnboardingAnswers"("userId");

-- CreateIndex
CREATE INDEX "UploadedPhoto_userId_idx" ON "UploadedPhoto"("userId");

-- CreateIndex
CREATE INDEX "GeneratedMoment_userId_idx" ON "GeneratedMoment"("userId");

-- CreateIndex
CREATE INDEX "GeneratedMoment_userId_momentIndex_idx" ON "GeneratedMoment"("userId", "momentIndex");

-- CreateIndex
CREATE UNIQUE INDEX "GeneratedMoment_userId_momentIndex_key" ON "GeneratedMoment"("userId", "momentIndex");

-- AddForeignKey
ALTER TABLE "RelationshipProfile" ADD CONSTRAINT "RelationshipProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingAnswers" ADD CONSTRAINT "OnboardingAnswers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UploadedPhoto" ADD CONSTRAINT "UploadedPhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedMoment" ADD CONSTRAINT "GeneratedMoment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
