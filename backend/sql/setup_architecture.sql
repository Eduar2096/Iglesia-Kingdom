ALTER TABLE public.unidad 
ADD COLUMN IF NOT EXISTS pastor_name text,
ADD COLUMN IF NOT EXISTS goal text,
ADD COLUMN IF NOT EXISTS active boolean DEFAULT true;

CREATE TABLE IF NOT EXISTS public.ministries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text UNIQUE NOT NULL,
    description text,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

DROP TRIGGER IF EXISTS update_ministries_updated_at ON public.ministries;
CREATE TRIGGER update_ministries_updated_at
BEFORE UPDATE ON public.ministries
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TABLE IF NOT EXISTS public.member_ministries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id uuid REFERENCES public.members(id) ON DELETE CASCADE,
    ministry_id uuid REFERENCES public.ministries(id) ON DELETE CASCADE,
    position text,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    CONSTRAINT valid_position CHECK (position IN ('encargado', 'asistente', 'servidor', 'lider_area'))
);

CREATE INDEX IF NOT EXISTS idx_member_ministries_member ON public.member_ministries(member_id);
CREATE INDEX IF NOT EXISTS idx_member_ministries_ministry ON public.member_ministries(ministry_id);

ALTER TABLE public.unidad ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ministries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_ministries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read unidad" ON public.unidad;
DROP POLICY IF EXISTS "Admin full access unidad" ON public.unidad;
DROP POLICY IF EXISTS "Pastor write assigned unidad" ON public.unidad;

CREATE POLICY "Public read unidad" ON public.unidad FOR SELECT TO public USING (true);
CREATE POLICY "Admin full access unidad" ON public.unidad TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'admin'));
CREATE POLICY "Pastor write assigned unidad" ON public.unidad FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'pastor' AND members.unit_id = unidad.id));

DROP POLICY IF EXISTS "Public read ministries" ON public.ministries;
DROP POLICY IF EXISTS "Admin full access ministries" ON public.ministries;
DROP POLICY IF EXISTS "Pastor write ministries" ON public.ministries;

CREATE POLICY "Public read ministries" ON public.ministries FOR SELECT TO public USING (true);
CREATE POLICY "Admin full access ministries" ON public.ministries TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'admin'));
CREATE POLICY "Pastor write ministries" ON public.ministries TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'pastor'));

DROP POLICY IF EXISTS "Public read member_ministries" ON public.member_ministries;
DROP POLICY IF EXISTS "Admin full access member_ministries" ON public.member_ministries;
DROP POLICY IF EXISTS "Pastor write member_ministries" ON public.member_ministries;

CREATE POLICY "Public read member_ministries" ON public.member_ministries FOR SELECT TO public USING (true);
CREATE POLICY "Admin full access member_ministries" ON public.member_ministries TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'admin'));
CREATE POLICY "Pastor write member_ministries" ON public.member_ministries TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role = 'pastor'));
