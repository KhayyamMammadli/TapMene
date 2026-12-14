CREATE TABLE "public"."cities" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "name_az"    text                     NOT NULL,
  "name_en"    text,
  "name_ru"    text,
  "active"     boolean                  NOT NULL DEFAULT true,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "cities_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."cities"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."cities" FROM "anon";

CREATE TABLE "public"."districts" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "city_id"    uuid                     NOT NULL,
  "name_az"    text                     NOT NULL,
  "name_en"    text,
  "name_ru"    text,
  "active"     boolean                  NOT NULL DEFAULT true,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "districts_id_city_id_key" UNIQUE (id, city_id),
  CONSTRAINT "districts_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."districts"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."districts" FROM "anon";

CREATE TABLE "public"."seller_areas" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "seller_id"   uuid                     NOT NULL,
  "city_id"     uuid                     NOT NULL,
  "district_id" uuid,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "seller_areas_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."seller_areas"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."seller_areas" FROM "anon";

CREATE TABLE "public"."seller_categories" (
  "seller_id"   uuid                     NOT NULL,
  "category_id" uuid                     NOT NULL,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "seller_categories_pkey" PRIMARY KEY (seller_id, category_id)
);

ALTER TABLE "public"."seller_categories"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."seller_categories" FROM "anon";

CREATE TABLE "public"."seller_profiles" (
  "user_id" uuid NOT NULL,
  CONSTRAINT "seller_profiles_pkey" PRIMARY KEY (user_id)
);

ALTER TABLE "public"."seller_profiles"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."seller_profiles" FROM "anon";

CREATE TABLE "public"."user_roles" (
  "user_id" uuid NOT NULL
);

ALTER TABLE "public"."user_roles"
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."user_roles" FROM "anon", "authenticated";

CREATE TYPE "public"."admin_role" AS ENUM (
  'super_admin',
  'moderator',
  'support'
);

ALTER TABLE "public"."user_roles"
  ADD COLUMN "role" public.admin_role NOT NULL;

ALTER TABLE "public"."user_roles"
  ADD COLUMN "created_at" timestamp WITH time zone NOT NULL DEFAULT now();

CREATE TYPE "public"."seller_type" AS ENUM (
  'individual',
  'business'
);

ALTER TABLE "public"."seller_profiles"
  ADD COLUMN "seller_type" public.seller_type NOT NULL;

CREATE TYPE "public"."verification_status" AS ENUM (
  'unverified',
  'pending',
  'verified',
  'rejected'
);

ALTER TABLE "public"."seller_profiles"
  ADD COLUMN "verification_status" public.verification_status NOT NULL DEFAULT 'unverified'::public.verification_status;

ALTER TABLE "public"."seller_profiles"
  ADD COLUMN "bio" text;

ALTER TABLE "public"."seller_profiles"
  ADD COLUMN "created_at" timestamp WITH time zone NOT NULL DEFAULT now();

ALTER TABLE "public"."seller_profiles"
  ADD COLUMN "updated_at" timestamp WITH time zone NOT NULL DEFAULT now();

ALTER TABLE "public"."districts"
  ADD CONSTRAINT "districts_city_id_fkey" FOREIGN KEY (city_id) REFERENCES public.cities(id);

ALTER TABLE "public"."seller_areas"
  ADD CONSTRAINT "seller_areas_city_id_fkey" FOREIGN KEY (city_id) REFERENCES public.cities(id);

ALTER TABLE "public"."seller_areas"
  ADD CONSTRAINT "seller_areas_district_id_city_id_fkey" FOREIGN KEY (district_id, city_id) REFERENCES public.districts(id, city_id);

ALTER TABLE "public"."seller_categories"
  ADD CONSTRAINT "seller_categories_category_id_fkey" FOREIGN KEY (category_id) REFERENCES public.categories(id);

ALTER TABLE "public"."seller_profiles"
  ADD CONSTRAINT "seller_profiles_bio_check" CHECK ((char_length(bio) <= 1000));

ALTER TABLE "public"."seller_areas"
  ADD CONSTRAINT "seller_areas_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.seller_profiles(user_id) ON DELETE CASCADE;

ALTER TABLE "public"."seller_categories"
  ADD CONSTRAINT "seller_categories_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.seller_profiles(user_id) ON DELETE CASCADE;

ALTER TABLE "public"."seller_profiles"
  ADD CONSTRAINT "seller_profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

ALTER TABLE "public"."user_roles"
  ADD CONSTRAINT "user_roles_pkey" PRIMARY KEY (user_id, ROLE);

ALTER TABLE "public"."user_roles"
  ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX districts_city_idx ON public.districts USING btree (city_id);

CREATE INDEX seller_areas_city_idx ON public.seller_areas USING btree (city_id);

CREATE UNIQUE INDEX seller_areas_city_unique ON public.seller_areas USING btree (seller_id, city_id)
  WHERE (district_id IS NULL);

CREATE UNIQUE INDEX seller_areas_district_unique ON public.seller_areas USING btree (seller_id, district_id)
  WHERE (district_id IS NOT NULL);

CREATE INDEX seller_categories_category_idx ON public.seller_categories USING btree (category_id);

CREATE TRIGGER cities_set_updated_at
  BEFORE UPDATE ON public.cities
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER districts_set_updated_at
  BEFORE UPDATE ON public.districts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER seller_profiles_set_updated_at
  BEFORE UPDATE ON public.seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "cities_read" ON "public"."cities"
  FOR SELECT
  TO "authenticated"
  USING (active);

CREATE POLICY "districts_read" ON "public"."districts"
  FOR SELECT
  TO "authenticated"
  USING ((active AND (EXISTS ( SELECT 1
   FROM public.cities
  WHERE ((cities.id = districts.city_id) AND cities.active)))));

CREATE POLICY "seller_areas_delete" ON "public"."seller_areas"
  FOR DELETE
  TO "authenticated"
  USING ((seller_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_areas_insert" ON "public"."seller_areas"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((seller_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM public.cities
  WHERE ((cities.id = seller_areas.city_id) AND cities.active))) AND ((district_id IS NULL) OR (EXISTS ( SELECT 1
   FROM public.districts
  WHERE ((districts.id = seller_areas.district_id) AND (districts.city_id = seller_areas.city_id) AND districts.active))))));

CREATE POLICY "seller_areas_read" ON "public"."seller_areas"
  FOR SELECT
  TO "authenticated"
  USING ((seller_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_categories_delete" ON "public"."seller_categories"
  FOR DELETE
  TO "authenticated"
  USING ((seller_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_categories_insert" ON "public"."seller_categories"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (((seller_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM public.categories
  WHERE ((categories.id = seller_categories.category_id) AND categories.active)))));

CREATE POLICY "seller_categories_read" ON "public"."seller_categories"
  FOR SELECT
  TO "authenticated"
  USING ((seller_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_profiles_insert" ON "public"."seller_profiles"
  FOR INSERT
  TO "authenticated"
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_profiles_read" ON "public"."seller_profiles"
  FOR SELECT
  TO "authenticated"
  USING ((user_id = ( SELECT auth.uid() AS uid)));

CREATE POLICY "seller_profiles_update" ON "public"."seller_profiles"
  FOR UPDATE
  TO "authenticated"
  USING ((user_id = ( SELECT auth.uid() AS uid)))
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)));

REVOKE ALL ON TABLE "public"."cities" FROM "authenticated";

GRANT SELECT ON TABLE "public"."cities" TO "authenticated";

REVOKE ALL ON TABLE "public"."cities" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."cities" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."cities" TO "service_role";

REVOKE ALL ON TABLE "public"."districts" FROM "authenticated";

GRANT SELECT ON TABLE "public"."districts" TO "authenticated";

REVOKE ALL ON TABLE "public"."districts" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."districts" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."districts" TO "service_role";

REVOKE ALL ON TABLE "public"."seller_areas" FROM "authenticated";

GRANT DELETE, INSERT, SELECT ON TABLE "public"."seller_areas" TO "authenticated";

REVOKE ALL ON TABLE "public"."seller_areas" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_areas" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_areas" TO "service_role";

REVOKE ALL ON TABLE "public"."seller_categories" FROM "authenticated";

GRANT DELETE, INSERT, SELECT ON TABLE "public"."seller_categories" TO "authenticated";

REVOKE ALL ON TABLE "public"."seller_categories" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_categories" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_categories" TO "service_role";

REVOKE ALL ON TABLE "public"."seller_profiles" FROM "authenticated";

REVOKE ALL ("bio") ON TABLE "public"."seller_profiles" FROM "authenticated";

GRANT INSERT ("bio"), UPDATE ("bio") ON TABLE "public"."seller_profiles" TO "authenticated";

REVOKE ALL ("seller_type") ON TABLE "public"."seller_profiles" FROM "authenticated";

GRANT INSERT ("seller_type"), UPDATE ("seller_type") ON TABLE "public"."seller_profiles" TO "authenticated";

REVOKE ALL ("user_id") ON TABLE "public"."seller_profiles" FROM "authenticated";

GRANT INSERT ("user_id") ON TABLE "public"."seller_profiles" TO "authenticated";

GRANT SELECT ON TABLE "public"."seller_profiles" TO "authenticated";

REVOKE ALL ON TABLE "public"."seller_profiles" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_profiles" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."seller_profiles" TO "service_role";

REVOKE ALL ON TABLE "public"."user_roles" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_roles" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."user_roles" TO "service_role";
