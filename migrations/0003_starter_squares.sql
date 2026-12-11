-- Starter Squares: the first Pool. Every Profile gets a full Card on day one.
-- General Squares have the 'any' Audience; the rest target one Commute Mode or Job Type.
-- 'Other' Job Type has no Squares of its own and is dealt general office Squares.
INSERT INTO squares (text, text_key, category, status, score, approved_at) VALUES
  ('Running for a train you then miss anyway', 'running for a train you then miss anyway', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone''s music leaking through headphones', 'someones music leaking through headphones', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Forgot your pass, ticket or card', 'forgot your pass ticket or card', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Rain, and no umbrella', 'rain and no umbrella', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Left home and realised you forgot something', 'left home and realised you forgot something', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stuck behind slow walkers', 'stuck behind slow walkers', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('A delay with no explanation', 'a delay with no explanation', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stood the whole way in', 'stood the whole way in', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Train cancelled', 'train cancelled', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Signal failure', 'signal failure', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone eating hot food on board', 'someone eating hot food on board', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('A stranger''s armpit at face height', 'a strangers armpit at face height', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Doors close in your face', 'doors close in your face', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('The bus is late, then three come at once', 'the bus is late then three come at once', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Bus goes past without stopping', 'bus goes past without stopping', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone takes a call on speaker', 'someone takes a call on speaker', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stuck in traffic and the stop is in sight', 'stuck in traffic and the stop is in sight', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Wrong change for the fare', 'wrong change for the fare', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Roadworks with nobody working', 'roadworks with nobody working', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Couldn''t find a parking space', 'couldnt find a parking space', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Cut up at a roundabout', 'cut up at a roundabout', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Fuel light comes on', 'fuel light comes on', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Sat-nav sends you the wrong way', 'satnav sends you the wrong way', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Puncture', 'puncture', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Pothole with your name on it', 'pothole with your name on it', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Car passes too close', 'car passes too close', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Drenched by a puddle', 'drenched by a puddle', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Bike lock key goes missing', 'bike lock key goes missing', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Wrong shoes for the weather', 'wrong shoes for the weather', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stuck behind someone walking and scrolling', 'stuck behind someone walking and scrolling', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Pedestrian crossing takes forever', 'pedestrian crossing takes forever', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Splashed by a passing car', 'splashed by a passing car', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Dodging a pigeon', 'dodging a pigeon', 'commute', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Meeting that could have been an email', 'meeting that could have been an email', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('"Can you see my screen?"', 'can you see my screen', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone is on mute', 'someone is on mute', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Printer jammed', 'printer jammed', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Wi-Fi drops mid-call', 'wifi drops midcall', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Reply-all chaos', 'replyall chaos', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Lift out of order', 'lift out of order', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone microwaves fish', 'someone microwaves fish', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Kettle left empty', 'kettle left empty', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Out-of-office reply from the one person you need', 'outofoffice reply from the one person you need', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Meeting overruns', 'meeting overruns', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Mystery calendar invite', 'mystery calendar invite', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Production is down', 'production is down', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Works on my machine', 'works on my machine', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('A flaky test fails again', 'a flaky test fails again', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Merge conflict', 'merge conflict', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone asks how long it will take', 'someone asks how long it will take', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Feedback is "make the logo bigger"', 'feedback is make the logo bigger', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Fonts missing on someone''s laptop', 'fonts missing on someones laptop', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stakeholder redesigns it in the meeting', 'stakeholder redesigns it in the meeting', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Final_v7_FINAL.fig', 'finalv7finalfig', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked for "just a quick tweak"', 'asked for just a quick tweak', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Priorities change mid-sprint', 'priorities change midsprint', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked for the roadmap again', 'asked for the roadmap again', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone says "quick win"', 'someone says quick win', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('"Can we just add a button?"', 'can we just add a button', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('A launch date moves', 'a launch date moves', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Brand colour argument', 'brand colour argument', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone wants to "go viral"', 'someone wants to go viral', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Last-minute copy change', 'lastminute copy change', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Typo spotted after sending', 'typo spotted after sending', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked to "make it pop"', 'asked to make it pop', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Prospect ghosts you', 'prospect ghosts you', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Deal slips to next quarter', 'deal slips to next quarter', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('CRM needs updating again', 'crm needs updating again', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked to hit target with no leads', 'asked to hit target with no leads', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Demo breaks live', 'demo breaks live', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Customer asks for a manager', 'customer asks for a manager', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('All caps email', 'all caps email', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Ticket queue never shrinks', 'ticket queue never shrinks', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Same question for the tenth time', 'same question for the tenth time', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Told "it''s urgent" by everyone', 'told its urgent by everyone', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Spreadsheet formula breaks', 'spreadsheet formula breaks', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Expenses chased', 'expenses chased', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Month-end crunch', 'monthend crunch', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Receipt gone missing', 'receipt gone missing', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Budget cut announced', 'budget cut announced', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Policy question nobody read the policy for', 'policy question nobody read the policy for', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Holiday clash', 'holiday clash', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Survey nobody answers', 'survey nobody answers', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Awkward onboarding', 'awkward onboarding', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked for a reference at 5pm', 'asked for a reference at 5pm', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Process nobody follows', 'process nobody follows', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Supplier is late', 'supplier is late', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Urgent request with no notice', 'urgent request with no notice', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Stock count is off', 'stock count is off', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked to "just make it work"', 'asked to just make it work', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Back-to-back meetings all day', 'backtoback meetings all day', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Someone wants a quick 1:1', 'someone wants a quick 11', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Asked for a status update', 'asked for a status update', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Budget says no', 'budget says no', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  ('Reorg rumours', 'reorg rumours', 'office', 'pool', 5, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

INSERT INTO square_audiences (square_id, audience)
SELECT id, CASE text_key
  WHEN 'running for a train you then miss anyway' THEN 'any'
  WHEN 'someones music leaking through headphones' THEN 'any'
  WHEN 'forgot your pass ticket or card' THEN 'any'
  WHEN 'rain and no umbrella' THEN 'any'
  WHEN 'left home and realised you forgot something' THEN 'any'
  WHEN 'stuck behind slow walkers' THEN 'any'
  WHEN 'a delay with no explanation' THEN 'any'
  WHEN 'stood the whole way in' THEN 'any'
  WHEN 'train cancelled' THEN 'Train or Tube'
  WHEN 'signal failure' THEN 'Train or Tube'
  WHEN 'someone eating hot food on board' THEN 'Train or Tube'
  WHEN 'a strangers armpit at face height' THEN 'Train or Tube'
  WHEN 'doors close in your face' THEN 'Train or Tube'
  WHEN 'the bus is late then three come at once' THEN 'Bus'
  WHEN 'bus goes past without stopping' THEN 'Bus'
  WHEN 'someone takes a call on speaker' THEN 'Bus'
  WHEN 'stuck in traffic and the stop is in sight' THEN 'Bus'
  WHEN 'wrong change for the fare' THEN 'Bus'
  WHEN 'roadworks with nobody working' THEN 'Car'
  WHEN 'couldnt find a parking space' THEN 'Car'
  WHEN 'cut up at a roundabout' THEN 'Car'
  WHEN 'fuel light comes on' THEN 'Car'
  WHEN 'satnav sends you the wrong way' THEN 'Car'
  WHEN 'puncture' THEN 'Bike'
  WHEN 'pothole with your name on it' THEN 'Bike'
  WHEN 'car passes too close' THEN 'Bike'
  WHEN 'drenched by a puddle' THEN 'Bike'
  WHEN 'bike lock key goes missing' THEN 'Bike'
  WHEN 'wrong shoes for the weather' THEN 'Walk'
  WHEN 'stuck behind someone walking and scrolling' THEN 'Walk'
  WHEN 'pedestrian crossing takes forever' THEN 'Walk'
  WHEN 'splashed by a passing car' THEN 'Walk'
  WHEN 'dodging a pigeon' THEN 'Walk'
  WHEN 'meeting that could have been an email' THEN 'any'
  WHEN 'can you see my screen' THEN 'any'
  WHEN 'someone is on mute' THEN 'any'
  WHEN 'printer jammed' THEN 'any'
  WHEN 'wifi drops midcall' THEN 'any'
  WHEN 'replyall chaos' THEN 'any'
  WHEN 'lift out of order' THEN 'any'
  WHEN 'someone microwaves fish' THEN 'any'
  WHEN 'kettle left empty' THEN 'any'
  WHEN 'outofoffice reply from the one person you need' THEN 'any'
  WHEN 'meeting overruns' THEN 'any'
  WHEN 'mystery calendar invite' THEN 'any'
  WHEN 'production is down' THEN 'Engineering'
  WHEN 'works on my machine' THEN 'Engineering'
  WHEN 'a flaky test fails again' THEN 'Engineering'
  WHEN 'merge conflict' THEN 'Engineering'
  WHEN 'someone asks how long it will take' THEN 'Engineering'
  WHEN 'feedback is make the logo bigger' THEN 'Design'
  WHEN 'fonts missing on someones laptop' THEN 'Design'
  WHEN 'stakeholder redesigns it in the meeting' THEN 'Design'
  WHEN 'finalv7finalfig' THEN 'Design'
  WHEN 'asked for just a quick tweak' THEN 'Design'
  WHEN 'priorities change midsprint' THEN 'Product'
  WHEN 'asked for the roadmap again' THEN 'Product'
  WHEN 'someone says quick win' THEN 'Product'
  WHEN 'can we just add a button' THEN 'Product'
  WHEN 'a launch date moves' THEN 'Product'
  WHEN 'brand colour argument' THEN 'Marketing'
  WHEN 'someone wants to go viral' THEN 'Marketing'
  WHEN 'lastminute copy change' THEN 'Marketing'
  WHEN 'typo spotted after sending' THEN 'Marketing'
  WHEN 'asked to make it pop' THEN 'Marketing'
  WHEN 'prospect ghosts you' THEN 'Sales'
  WHEN 'deal slips to next quarter' THEN 'Sales'
  WHEN 'crm needs updating again' THEN 'Sales'
  WHEN 'asked to hit target with no leads' THEN 'Sales'
  WHEN 'demo breaks live' THEN 'Sales'
  WHEN 'customer asks for a manager' THEN 'Customer support'
  WHEN 'all caps email' THEN 'Customer support'
  WHEN 'ticket queue never shrinks' THEN 'Customer support'
  WHEN 'same question for the tenth time' THEN 'Customer support'
  WHEN 'told its urgent by everyone' THEN 'Customer support'
  WHEN 'spreadsheet formula breaks' THEN 'Finance'
  WHEN 'expenses chased' THEN 'Finance'
  WHEN 'monthend crunch' THEN 'Finance'
  WHEN 'receipt gone missing' THEN 'Finance'
  WHEN 'budget cut announced' THEN 'Finance'
  WHEN 'policy question nobody read the policy for' THEN 'HR / People'
  WHEN 'holiday clash' THEN 'HR / People'
  WHEN 'survey nobody answers' THEN 'HR / People'
  WHEN 'awkward onboarding' THEN 'HR / People'
  WHEN 'asked for a reference at 5pm' THEN 'HR / People'
  WHEN 'process nobody follows' THEN 'Operations'
  WHEN 'supplier is late' THEN 'Operations'
  WHEN 'urgent request with no notice' THEN 'Operations'
  WHEN 'stock count is off' THEN 'Operations'
  WHEN 'asked to just make it work' THEN 'Operations'
  WHEN 'backtoback meetings all day' THEN 'Management'
  WHEN 'someone wants a quick 11' THEN 'Management'
  WHEN 'asked for a status update' THEN 'Management'
  WHEN 'budget says no' THEN 'Management'
  WHEN 'reorg rumours' THEN 'Management'
END
FROM squares
WHERE suggested_by IS NULL AND status = 'pool';
