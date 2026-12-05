-- CreateIndex
CREATE INDEX "Anime_title_trgm_idx" ON "Anime" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Person_name_trgm_idx" ON "Person" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "Studio_name_trgm_idx" ON "Studio" USING GIN ("name" gin_trgm_ops);
