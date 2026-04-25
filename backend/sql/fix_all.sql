-- DELETE old policies to avoid duplicates
DROP POLICY IF EXISTS "Anyone can view active events" ON public.events;
DROP POLICY IF EXISTS "Staff can view all events" ON public.events;
DROP POLICY IF EXISTS "Admin/pastor/lider can insert events" ON public.events;
DROP POLICY IF EXISTS "Admin/pastor/lider can update events" ON public.events;
DROP POLICY IF EXISTS "Admin can delete events" ON public.events;
DROP POLICY IF EXISTS "Admin/pastor can delete events" ON public.events;

DROP POLICY IF EXISTS "Admin/pastor/lider can view registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Admin can delete registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Admin/pastor can delete registrations" ON public.event_registrations;
DROP POLICY IF EXISTS "Public can insert event registrations" ON public.event_registrations;

-- EVENTS POLICIES
CREATE POLICY "Anyone can view active events" ON public.events FOR SELECT USING (status IN ('published', 'upcoming'));

CREATE POLICY "Staff can view all events" ON public.events FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor', 'lider')));

CREATE POLICY "Admin/pastor/lider can insert events" ON public.events FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor', 'lider')));

CREATE POLICY "Admin/pastor/lider can update events" ON public.events FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor', 'lider')));

CREATE POLICY "Admin/pastor can delete events" ON public.events FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor')));

-- EVENT REGISTRATIONS POLICIES
CREATE POLICY "Public can insert event registrations" ON public.event_registrations FOR INSERT TO public WITH CHECK (true);

CREATE POLICY "Admin/pastor/lider can view registrations" ON public.event_registrations FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor', 'lider')));

CREATE POLICY "Admin/pastor can delete registrations" ON public.event_registrations FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.members WHERE members.user_id = auth.uid() AND members.role IN ('admin', 'pastor')));
