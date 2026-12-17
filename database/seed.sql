-- StrapCheck AI - Seed Data
-- Populates initial Safety Academy modules and demonstration baseline records.

INSERT INTO learning_modules (id, slug, title, category, duration_minutes, summary, content_markdown, quiz_json, sort_order)
VALUES
(
    '11111111-1111-1111-1111-111111111101',
    'helmet-fitting-guide',
    'Proper Helmet Fitting & Sizing Guide',
    'helmet_fit',
    5,
    'Learn how to measure head circumference, verify crown contact, and eliminate dangerous helmet roll-off.',
    E'## Why Helmet Fit Matters\nA loose helmet can rotate or detach during an impact.\n\n### 3-Point Fit Inspection\n1. **Level Position**: The front rim should sit ~2 cm above your eyebrows.\n2. **Snug Cheek Pads**: Pads should press gently without pinching.\n3. **Roll-Off Test**: With the strap fastened, try rotating the helmet forward; it should not slip past your brow.',
    '[{"id":"q1","question":"Where should the front brow of a properly fitted helmet sit?","options":["Roughly 2 cm above the eyebrows","Resting on the nose bridge","Tilted back past the hairline"],"correctIndex":0},{"id":"q2","question":"What should happen when you perform a roll-off test with the strap fastened?","options":["The helmet lifts off easily","The helmet stays secure and moves the scalp slightly","The chin strap opens automatically"],"correctIndex":1}]'::jsonb,
    1
),
(
    '11111111-1111-1111-1111-111111111102',
    'chin-strap-fastening',
    'Chin Strap Fastening & Two-Finger Rule',
    'chin_strap',
    4,
    'Understand D-ring and micrometric buckle fastening and how to verify strap tension manually.',
    E'## The Two-Finger Tension Rule\nVisual checks alone cannot confirm strap tension—always perform a physical check.\n\n### Steps\n1. Route D-rings or click the micrometric buckle firmly until it locks.\n2. Slide two fingers flat between the strap and your chin.\n3. You should feel snug resistance—never loose slack, never choking pressure.',
    '[{"id":"q1","question":"How many fingers should fit snugly between a properly fastened chin strap and your chin?","options":["Two fingers flat","Four fingers stacked","None at all"],"correctIndex":0},{"id":"q2","question":"Can a camera detect exact strap tension?","options":["Yes, cameras measure Newton tension","No, physical manual inspection is always required","Only at night"],"correctIndex":1}]'::jsonb,
    2
),
(
    '11111111-1111-1111-1111-111111111103',
    'passenger-pillion-safety',
    'Pillion Passenger Helmet & Mounting Safety',
    'passenger_safety',
    5,
    'Ensure your pillion rider wears a certified, strapped helmet and maintains safe balance.',
    E'## Protecting Your Pillion Rider\nBoth rider and passenger share equal exposure in traffic.\n\n### Pre-Ride Pillion Checklist\n- Verify a properly sized helmet for the passenger.\n- Confirm passenger chin strap fastening.\n- Ensure passenger feet rest firmly on footpegs before moving.',
    '[{"id":"q1","question":"When should a pillion passenger fasten their chin strap?","options":["Before the motorcycle starts moving","Only on highways","After reaching 40 km/h"],"correctIndex":0}]'::jsonb,
    3
),
(
    '11111111-1111-1111-1111-111111111104',
    'defensive-two-wheeler-riding',
    'Defensive Two-Wheeler Riding & Blind Spots',
    'defensive_riding',
    6,
    'Anticipate hazards, stay visible outside heavy vehicle blind spots, and maintain safe braking margins.',
    E'## Defensive Positioning\n- Avoid lingering in truck and bus blind spots.\n- Keep a minimum 2–3 second following distance in dry weather and 4+ seconds in rain.\n- Scan intersections before entering even on a green signal.',
    '[{"id":"q1","question":"What following distance is recommended in wet weather?","options":["1 second","4 or more seconds","Half a bike length"],"correctIndex":1}]'::jsonb,
    4
),
(
    '11111111-1111-1111-1111-111111111105',
    'emergency-response-112',
    'Post-Crash Emergency Response & India 112',
    'emergency_response',
    5,
    'Know what to do first at an accident scene, how to call 112, and why not to remove an injured rider helmet unnecessarily.',
    E'## First Response Basics\n1. **Secure the Scene**: Move to a safe side if possible and turn on hazard indicators.\n2. **Call 112**: India''s unified emergency response number connects Police, Ambulance, and Fire.\n3. **Helmet Rule**: Do not remove an injured rider''s helmet unless trained or required for airway access.',
    '[{"id":"q1","question":"What is India''s unified emergency helpline number?","options":["112","999","411"],"correctIndex":0}]'::jsonb,
    5
)
ON CONFLICT (slug) DO NOTHING;
