-- supabase/seed.sql
-- DEVELOPMENT ONLY — SAMPLE DATA. Do NOT run this file in production.
-- Before running: replace YOUR_USER_ID_HERE with your auth.users UUID
-- (find it in Supabase Dashboard -> Authentication -> Users).

-- 1. Two example clubs
insert into public.clubs (name, slug, description, emoji)
values
  (
    'Coding & AI Club',
    'coding-ai-club',
    'Weekly build nights, hackathons, and applied AI project demos.',
    '💻'
  ),
  (
    'Photography & Design Club',
    'photography-design-club',
    'Campus photowalks, poster critiques, and creative visual showcases.',
    '📸'
  )
on conflict (slug) do nothing;

-- 2. Sample posts covering every visibility, flag, and status case
insert into public.posts (
  author_id,
  club_id,
  visibility,
  as_club,
  category,
  title,
  body,
  link_url,
  is_official,
  is_pinned,
  status
)
values
  -- Home-only student project post
  (
    'YOUR_USER_ID_HERE',
    null,
    'home',
    false,
    'project',
    'Built a campus bus tracker over the weekend',
    'Live ETA map for the morning shuttle routes. Feedback welcome!',
    'https://github.com',
    false,
    false,
    'live'
  ),
  -- Club-only post (must NEVER appear on the home feed)
  (
    'YOUR_USER_ID_HERE',
    (select id from public.clubs where slug = 'coding-ai-club' limit 1),
    'club',
    false,
    'campus',
    'Friday build night room change',
    'We are meeting in Lab 302 instead of the usual seminar hall.',
    null,
    false,
    false,
    'live'
  ),
  -- Both home + club post
  (
    'YOUR_USER_ID_HERE',
    (select id from public.clubs where slug = 'photography-design-club' limit 1),
    'both',
    false,
    'creative',
    'Golden hour photowalk this Saturday',
    'Meet at the main quad at 5:15 PM. Bring any camera or phone.',
    null,
    false,
    false,
    'live'
  ),
  -- Official + pinned post
  (
    'YOUR_USER_ID_HERE',
    null,
    'home',
    false,
    'official',
    'Mid-semester exam timetable published',
    'The official exam schedule for all departments is now available. Check your department noticeboard for room allocations.',
    null,
    true,
    true,
    'live'
  ),
  -- Retracted post (stays visible with Retracted label, no body/image)
  (
    'YOUR_USER_ID_HERE',
    null,
    'home',
    false,
    'official',
    'Library closed on Wednesday (Withdrawn)',
    '',
    null,
    true,
    false,
    'retracted'
  ),
  -- Hidden post (visible only to author and admins)
  (
    'YOUR_USER_ID_HERE',
    null,
    'home',
    false,
    'fun',
    'Hidden meme post for moderation testing',
    'This post is hidden and should only be visible to its author and admins.',
    null,
    false,
    false,
    'hidden'
  );


-- 3. Sample AI research hub papers (uses the same YOUR_USER_ID_HERE placeholder)
insert into public.research_papers (
  title,
  authors,
  year,
  category,
  summary,
  link_url,
  created_by
)
values
  (
    'Attention Is All You Need',
    'Vaswani et al.',
    2017,
    'NLP',
    'Introduces the Transformer architecture, which processes all words in a sentence together using self-attention instead of reading one word at a time. This made language models much faster to train and is the foundation behind modern LLMs.',
    'https://arxiv.org/abs/1706.03762',
    'YOUR_USER_ID_HERE'
  ),
  (
    'Deep Residual Learning for Image Recognition',
    'He et al.',
    2015,
    'Computer Vision',
    'Shows how adding simple skip connections (ResNets) lets neural networks grow much deeper without losing accuracy during training. It became a standard building block for image classification and object detection.',
    'https://arxiv.org/abs/1512.03385',
    'YOUR_USER_ID_HERE'
  ),
  (
    'LoRA: Low-Rank Adaptation of Large Language Models',
    'Hu et al.',
    2021,
    'Generative AI',
    'Presents a lightweight way to fine-tune huge language models by freezing the original weights and training small add-on matrices instead. This cuts memory and compute costs dramatically while matching full fine-tuning quality.',
    'https://arxiv.org/abs/2106.09685',
    'YOUR_USER_ID_HERE'
  );
