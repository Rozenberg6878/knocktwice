import type { ServiceSlug } from '@/config/services';
import type { TopicKey } from '@/lib/schema';
import { formatPrice, pricing } from '@/config/pricing';

/*
 * Text in 'p', 'answer', 'note' and 'list' blocks may contain links written as
 * [label](/internal-path) or [label](https://external.site/page). Internal links
 * build the site's topic network; external links go only to authoritative sources
 * (police, regulators, government), listed again in `sources`.
 */

export type ArticleBlock =
  | { type: 'p'; text: string }
  /** A direct one-to-three sentence answer to the heading above it, shown as a highlighted box. */
  | { type: 'answer'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'note'; text: string }
  | { type: 'compare'; headers: [string, string, string]; rows: [string, string, string][] };

export type Article = {
  slug: string;
  title: string;
  description: string;
  summary: string;
  published: string; // ISO date
  updated?: string;
  readingMinutes: number;
  topic: string;
  body: ArticleBlock[];
  related: ServiceSlug[];
  /** Entities the article is mainly about / also mentions (schema.org about / mentions). */
  about?: TopicKey[];
  mentions?: TopicKey[];
  /** Authoritative outside sources the article draws on, shown at the end. */
  sources?: { name: string; url: string }[];
  /** Questions answered at the end of the article (also emitted as FAQPage markup). */
  faqs?: { q: string; a: string }[];
};

export const articles: Article[] = [
  {
    slug: 'battery-vs-wired-security-cameras',
    title: 'Battery cameras vs. wired cameras: which suits your home?',
    description:
      'A plain-language comparison of battery-powered and wired security cameras: installation, reliability, recording, maintenance and cost considerations for homeowners.',
    summary: 'How the two types differ in installation, recording, upkeep and reliability — and how to decide.',
    published: '2026-12-03',
    readingMinutes: 6,
    topic: 'Cameras',
    related: ['security-camera-installation', 'customer-owned-equipment-installation'],
    about: ['securityCamera'],
    mentions: ['lithiumIonBattery', 'wifi'],
    sources: [{ name: 'Electrical Safety Authority (Ontario): Hire a Licensed Electrical Contractor', url: 'https://esasafe.com/consumer-protection/hire-licensed/' }],
    body: [
      { type: 'p', text: 'If you are shopping for home cameras, the first fork in the road is power: does the camera run on a rechargeable battery, or is it connected to a cable? Both can work well. The right choice depends on your home, how much you want to record and how much upkeep you are willing to do.' },
      { type: 'note', text: 'Every model is different. Battery life, recording features and weather ratings vary widely, so always check the manufacturer’s specifications for the exact camera you are considering.' },
      { type: 'h2', text: 'The short version' },
      {
        type: 'compare',
        headers: ['', 'Battery / wireless', 'Wired (incl. PoE)'],
        rows: [
          ['Installation', 'Usually no cables through walls; mounts almost anywhere with Wi-Fi', 'Cables must be run to each camera; more planning and labour'],
          ['Power', 'Rechargeable battery, sometimes with an optional solar panel', 'Constant power from a cable or adapter'],
          ['Recording style', 'Typically records short clips when motion is detected', 'Often capable of continuous (24/7) recording'],
          ['Connection', 'Wi-Fi — signal strength at the mounting spot matters', 'Network cable (PoE) or Wi-Fi with a power cable'],
          ['Upkeep', 'Periodic recharging, more often in cold weather', 'Little routine upkeep once installed'],
          ['Flexibility', 'Easy to move or add later', 'Harder to move once cables are in place'],
        ],
      },
      { type: 'h2', text: 'When battery cameras make sense' },
      { type: 'list', items: ['You want cameras up without opening walls or running cables outside', 'You rent, or may move, and want equipment you can take with you', 'You mainly want alerts and clips when something happens, not 24/7 footage', 'Your Wi-Fi is strong at the places you want cameras'] },
      { type: 'p', text: 'The trade-off is maintenance. You will need to recharge or swap batteries, and how often depends on the model, how busy the area is, your motion settings and the temperature. In an Ontario winter, expect batteries to drain faster than in summer. Some cameras accept a small solar panel, which can help in sunny spots.' },
      { type: 'h2', text: 'When wired cameras make sense' },
      { type: 'list', items: ['You want continuous recording, not just motion clips', 'You want to avoid recharging altogether', 'You are renovating anyway, so walls and soffits are open', 'You want many cameras recording to one local recorder (NVR)'] },
      { type: 'p', text: 'Wired systems take more work to install, because cable has to reach every camera — through attics, basements or exterior walls. That is skilled work, and in some cases it overlaps with electrical work, which in Ontario must be done by appropriately licensed people: the [Electrical Safety Authority](https://esasafe.com/consumer-protection/hire-licensed/) explains how to check that a contractor is licensed. Knock Twice installs battery and wireless cameras today, and is adding wired systems soon.' },
      { type: 'h2', text: 'Questions to ask yourself' },
      { type: 'list', items: ['What do I actually want to see — faces at the door, cars in the driveway, the back gate?', 'Do I want to review every minute of the day, or just what happened when motion was detected?', 'Is my Wi-Fi strong at the door and the driveway? (Test it with your phone standing where the camera would go.)', 'Am I happy to recharge batteries a few times a year — or more?', 'Will I need a subscription to save video? What does it cost per year?'] },
      { type: 'h2', text: 'A practical approach' },
      { type: 'p', text: 'Many homeowners start with a battery doorbell and one or two battery cameras covering the driveway and back door. If you later find you want 24/7 recording of a particular spot, that is the place to consider a wired camera. Starting small means you learn what you actually use before investing more.' },
    ],
  },
  {
    slug: 'motion-vs-continuous-recording',
    title: 'Motion recording vs. continuous recording, explained',
    description:
      'What motion-triggered and continuous (24/7) recording really mean for home security cameras, including storage, missed moments, alerts and subscriptions.',
    summary: 'What each recording mode captures, what it can miss, and how storage and subscriptions fit in.',
    published: '2026-12-03',
    readingMinutes: 5,
    topic: 'Cameras',
    related: ['security-camera-installation', 'troubleshooting-and-support'],
    body: [
      { type: 'p', text: 'Camera boxes and apps use the words “recording”, “events”, “clips” and “history” in slightly different ways. Understanding the two basic modes will help you choose equipment and set it up so you get the footage you expect.' },
      { type: 'h2', text: 'Motion (event) recording' },
      { type: 'p', text: 'The camera stays in a low-power state and starts recording when it detects motion or a person, saving a short clip. This is how most battery cameras work, because recording all day would drain the battery quickly.' },
      { type: 'list', items: ['Saves storage and battery', 'Makes footage easy to review — you see only what happened', 'Can miss the first second or two while the camera wakes up (varies by model)', 'May miss slow or distant movement, depending on sensitivity and detection type'] },
      { type: 'h2', text: 'Continuous (24/7) recording' },
      { type: 'p', text: 'The camera records all the time, usually to a local recorder, a memory card or a cloud plan that supports it. This normally requires constant power, so it is mostly found on wired or plugged-in cameras.' },
      { type: 'list', items: ['Nothing is missed while the camera is working', 'Needs much more storage', 'Reviewing footage takes longer, although many apps mark motion events on the timeline', 'Usually needs a constant power supply'] },
      { type: 'h2', text: 'Where does the footage go?' },
      { type: 'p', text: 'Clips are stored either locally (a memory card, a hub, or a recorder in your home) or in the manufacturer’s cloud. Cloud storage is often a paid subscription, and features like saving clips, longer history or person detection may depend on that plan. Local storage avoids monthly fees but can be lost if the device is stolen or damaged.' },
      { type: 'note', text: 'Check what your camera does without a subscription before you buy. Some models offer live view only; others store clips locally for free.' },
      { type: 'h2', text: 'Getting motion recording right' },
      { type: 'list', items: ['Aim cameras so people walk across or toward them at a reasonable distance', 'Use activity zones to ignore the street, trees and neighbours’ property', 'Adjust sensitivity gradually — too high means constant alerts; too low means missed events', 'Test by walking the path a visitor would take and checking the clip'] },
      { type: 'p', text: 'During installation we tune zones and sensitivity with you, then show you how to adjust them later. Most frustration with cameras comes from settings, not hardware.' },
    ],
  },
  {
    slug: 'internet-and-power-outages',
    title: 'What happens to cameras and alarms during internet or power outages?',
    description:
      'How home security cameras, video doorbells and wireless alarms typically behave when the internet or power goes out, and how to plan for it. Model-dependent guidance.',
    summary: 'A realistic look at what keeps working, what stops, and the backup options to ask about.',
    published: '2026-12-03',
    readingMinutes: 6,
    topic: 'Planning',
    related: ['wireless-alarm-installation', 'security-camera-installation', 'troubleshooting-and-support'],
    body: [
      { type: 'p', text: 'Most consumer security devices rely on two things: power and an internet connection. When one of them goes down, some features stop. Knowing what to expect — for your specific equipment — avoids unpleasant surprises.' },
      { type: 'note', text: 'Behaviour differs by brand and model. Treat this article as a guide to the questions to ask, then check your manufacturer’s documentation.' },
      { type: 'h2', text: 'If the internet goes down' },
      { type: 'list', items: ['Cloud-connected cameras and doorbells usually can’t send alerts or upload clips', 'Some cameras keep recording to a memory card or local hub and upload later; others don’t record at all', 'You typically can’t view cameras remotely until the connection returns', 'Many wireless alarm systems still detect and sound the siren locally, because sensors talk directly to the panel — but phone alerts may stop', 'Some alarm systems offer a cellular backup connection, often as a paid option'] },
      { type: 'h2', text: 'If the power goes out' },
      { type: 'list', items: ['Battery cameras and doorbells keep running on their own batteries — but your router and modem usually don’t, so they may lose their connection', 'Alarm panels often include a backup battery; how long it lasts varies', 'Plug-in and wired cameras stop unless they are on a backup power supply'] },
      { type: 'p', text: 'A small uninterruptible power supply (UPS) for your modem and router can keep the internet up for a while during short outages, if your internet service itself stays up. Size and runtime depend on your equipment; this is something to discuss with an electronics retailer.' },
      { type: 'h2', text: 'Questions to ask before you buy' },
      { type: 'list', items: ['Does the camera record locally when the internet is down?', 'Does the alarm panel have a backup battery, and how long is it rated for?', 'Does the alarm system offer cellular backup? Is there a fee?', 'Will the siren sound without internet?', 'What happens to automations and schedules during an outage?'] },
      { type: 'h2', text: 'After an outage' },
      { type: 'p', text: 'Most devices reconnect on their own. If some don’t — especially after a router replacement or a change of internet provider — they may need to be reconnected to the network. That is one of the most common troubleshooting calls we get.' },
    ],
  },
  {
    slug: 'preparing-for-installation',
    title: 'How to prepare for a security installation',
    description:
      'A simple checklist to prepare for a home camera, doorbell or wireless alarm installation: accounts, Wi-Fi, access, equipment and decisions to make beforehand.',
    summary: 'A short checklist so your installation is smooth, quick and done the way you want.',
    published: '2026-12-03',
    readingMinutes: 4,
    topic: 'Planning',
    related: ['customer-owned-equipment-installation', 'security-camera-installation', 'wireless-alarm-installation'],
    body: [
      { type: 'p', text: 'A little preparation makes installation day faster and means you end up with a system set up the way you want. None of this is complicated — and if you’re unsure about anything, we’ll help on the day.' },
      { type: 'h2', text: 'A week or so before' },
      { type: 'list', items: ['If you are supplying equipment, check that everything has arrived and the boxes are complete', 'Charge battery cameras and doorbells fully if the manual recommends it', 'Note the brand and model numbers — we may ask to confirm compatibility', 'If you live in a condo, townhouse complex or rental, get written permission for anything mounted outside your unit'] },
      { type: 'h2', text: 'Accounts and Wi-Fi' },
      { type: 'list', items: ['Install the manufacturer’s app on your phone and create your account in your own name', 'Have your Wi-Fi network name and password ready — you will enter it yourself', 'Make sure your phone is updated and you can receive the app’s verification codes', 'Decide who else in the household should have access'] },
      { type: 'note', text: 'Never email or text anyone your alarm codes or account passwords — including us. We will never ask for them.' },
      { type: 'h2', text: 'Decisions to think about' },
      { type: 'list', items: ['What do you most want to see or be alerted to?', 'Which doors does your household actually use day to day? (Keypad placement.)', 'Do you have pets that roam while the alarm is armed?', 'Are there neighbours’ windows or yards you want to keep out of view?'] },
      { type: 'h2', text: 'On the day' },
      { type: 'list', items: ['Clear access to doors, windows and mounting spots', 'Move vehicles if we need to reach the driveway or garage', 'Secure pets', 'Set aside time at the end for the walkthrough — it is the most valuable part'] },
    ],
  },
  {
    slug: 'comparing-security-installation-quotes',
    title: 'How to compare security installation quotes',
    description:
      'What to look for when comparing home security installation quotes: scope, equipment, labour, subscriptions, contracts, exclusions and the questions to ask every installer.',
    summary: 'The questions that make quotes comparable — and the details that hide in the fine print.',
    published: '2026-12-03',
    readingMinutes: 6,
    topic: 'Buying advice',
    related: ['security-camera-installation', 'wireless-alarm-installation', 'customer-owned-equipment-installation'],
    body: [
      { type: 'p', text: 'Security quotes can be hard to compare. One installer bundles equipment, another quotes labour only, a third offers “free” installation tied to a long monitoring contract. Here is how to line them up fairly.' },
      { type: 'h2', text: 'Separate the four costs' },
      { type: 'list', items: ['Equipment — what devices, which models, and who owns them', 'Installation labour — what is included, and what would cost extra', 'Subscriptions — cloud recording or app plans, paid to the manufacturer', 'Monitoring — a separate monthly service, if you want one, usually with its own contract'] },
      { type: 'p', text: 'A low monthly price can hide a long contract; a low installation price can exclude things you assumed were included. Ask for each part in writing.' },
      { type: 'h2', text: 'Questions to ask every installer' },
      { type: 'list', items: ['Exactly which devices are included, by model?', 'Do I own the equipment outright, or is it tied to a contract?', 'Is there a contract term or cancellation fee?', 'What does the price exclude — brick, high mounting, travel, extra sensors?', 'Will the system work without a subscription? What features would I lose?', 'Who do I contact if something stops working, and what does that cost?', 'Is there any written warranty on workmanship? What does it cover?', 'Do you carry liability insurance? (Ask to see the certificate.)'] },
      { type: 'h2', text: 'Watch for' },
      { type: 'list', items: ['Pressure to sign the same day', 'Scare tactics or crime statistics with no source', 'Quotes that don’t name equipment models', 'Monitoring bundled in when you only asked for cameras', 'Requests for your alarm codes or account passwords — a reputable installer never needs them'] },
      { type: 'note', text: 'In Ontario, consumer protection rules can apply to some home service contracts, especially those signed at your door. If you are signing a contract, read it carefully and consult the Ontario government’s consumer protection resources if you have questions.' },
      { type: 'h2', text: 'How we quote' },
      { type: 'p', text: 'Our quotes list labour separately from equipment, state assumptions and exclusions, and include any travel charge before you agree to anything. We don’t sell monitoring contracts and don’t require subscriptions.' },
    ],
  },
  {
    slug: 'security-camera-installation-cost-toronto',
    title: 'How much does security camera installation cost in Toronto and the GTA?',
    description:
      'What home security camera, video doorbell and wireless alarm installation costs in Toronto and the GTA: labour prices, equipment, subscriptions and what changes the price.',
    summary: 'Real labour prices, what is and isn’t included, and the things that push a quote up or down.',
    published: '2026-12-22',
    readingMinutes: 6,
    topic: 'Pricing',
    related: ['security-camera-installation', 'video-doorbell-installation', 'wireless-alarm-installation'],
    about: ['securityCamera', 'homeSecurity'],
    mentions: ['videoDoorbell', 'securityAlarm', 'gta'],
    body: [
      { type: 'h2', text: 'How much does it cost to install one security camera?' },
      { type: 'answer', text: `At Knock Twice, installing the first battery or wireless security camera costs ${formatPrice(pricing.cameras.first)} in labour, and each additional camera on the same visit costs ${formatPrice(pricing.cameras.additional)}. The camera itself, any cloud subscription and tax are extra.` },
      { type: 'p', text: 'The first camera costs more because it includes the visit itself: travel, a Wi-Fi check around the house, and setting up the app on your phone. Every camera after that only adds the mounting, pairing and tuning time. You can see every price on our [pricing page](/pricing).' },
      { type: 'h2', text: 'How much does a typical home system cost to install?' },
      { type: 'answer', text: `A common setup in a GTA house, two outdoor cameras and a video doorbell, costs ${formatPrice(pricing.cameras.first + pricing.cameras.additional + pricing.doorbell.addOn)} in installation labour with Knock Twice. Adding a starter wireless alarm brings it to ${formatPrice(pricing.cameras.first + pricing.cameras.additional + pricing.doorbell.addOn + pricing.alarm.starter)}.` },
      {
        type: 'compare',
        headers: ['Installation (labour only)', 'What it covers', 'Price'],
        rows: [
          ['First camera', 'Visit, Wi-Fi check, mounting, app setup, walkthrough', formatPrice(pricing.cameras.first)],
          ['Each extra camera', 'Mounting, pairing and motion-zone setup on the same visit', formatPrice(pricing.cameras.additional)],
          ['Video doorbell on its own', 'Mounting, app setup and chime pairing', formatPrice(pricing.doorbell.standalone)],
          ['Video doorbell added to an install', 'Same work, on a visit we are already making', formatPrice(pricing.doorbell.addOn)],
          ['Starter wireless alarm', `Panel, keypad, ${pricing.alarm.starterIncludes.contactSensors} door/window sensors and ${pricing.alarm.starterIncludes.motionSensors} motion sensor`, formatPrice(pricing.alarm.starter)],
          ['Troubleshooting visit', 'Diagnosis and fixes, first hour included', formatPrice(pricing.troubleshooting.firstHour)],
        ],
      },
      { type: 'p', text: 'Not sure what you need? The [system builder](/build-your-system) adds it up as you choose cameras, doorbells and sensors.' },
      { type: 'h2', text: 'Is the equipment included in the installation price?' },
      { type: 'answer', text: 'No. Installation prices cover labour only. You can supply your own cameras, or we can quote equipment separately as its own line, so you always see what you are paying for the hardware and what you are paying for the work.' },
      { type: 'p', text: 'Many homeowners already have a box from Costco, Best Buy or Amazon. We install [equipment you already own](/services/customer-owned-equipment-installation), including [Ring](/installation/ring), [Google Nest](/installation/google-nest), [Reolink](/installation/reolink), [eufy](/installation/eufy), [Arlo](/installation/arlo) and [Lorex](/installation/lorex).' },
      { type: 'h2', text: 'What makes an installation cost more?' },
      { type: 'answer', text: 'Hard walls, high mounting spots and weak Wi-Fi are the usual reasons a quote goes up. All of them are spelled out in your written quote before you agree to anything.' },
      { type: 'list', items: [
        'Brick, stone or stucco walls, which need masonry anchors and more time than siding or wood',
        'Mounting spots above normal ladder height, such as a high peak on a two-storey house',
        'Weak Wi-Fi where a camera needs to go, which may need a mesh point before the camera works reliably',
        'Wired or PoE camera systems, which need cables run through the house (we don’t do this kind of work)',
        'Travel to areas outside our usual range, always stated in the written quote first',
      ] },
      { type: 'h2', text: 'Are there monthly fees after installation?' },
      { type: 'answer', text: 'There are no monthly fees from Knock Twice. Some camera brands charge their own optional subscription to save video in the cloud; others record to a home base station or SD card for free.' },
      { type: 'p', text: 'If you want to avoid subscriptions, ask about cameras with local storage before you buy. Our guide to [motion vs. continuous recording](/resources/motion-vs-continuous-recording) explains the trade-offs, and [how to compare installation quotes](/resources/comparing-security-installation-quotes) shows what to check in any quote.' },
    ],
    faqs: [
      { q: 'Is it cheaper to install security cameras myself?', a: 'Doing it yourself saves the labour cost if you are comfortable on a ladder, drilling into your wall type and setting up the app. Many people hire an installer for placement, masonry mounting and getting motion alerts tuned so they are actually useful.' },
      { q: 'Do I have to commit to anything when I ask for an estimate?', a: 'No. Estimates are no obligation, and you get a written quote before any work starts.' },
      { q: 'Do prices change for different GTA cities?', a: 'Labour prices are the same across our service area. Any travel charge for a farther area is stated in your written quote before you agree to anything.' },
    ],
  },
  {
    slug: 'how-many-security-cameras-does-a-house-need',
    title: 'How many security cameras does a house need?',
    description:
      'How many security cameras a detached, semi-detached or townhouse home in the GTA usually needs, where to put them, and when a video doorbell is enough.',
    summary: 'A practical count for detached homes, semis and townhouses, and the spots that matter most.',
    published: '2026-12-22',
    readingMinutes: 5,
    topic: 'Planning',
    related: ['security-camera-installation', 'video-doorbell-installation'],
    about: ['securityCamera', 'homeSecurity'],
    mentions: ['videoDoorbell', 'motorVehicleTheft', 'burglary'],
    body: [
      { type: 'h2', text: 'How many cameras does an average house need?' },
      { type: 'answer', text: 'Most GTA houses are well covered by a video doorbell plus two to four outdoor cameras: one on the driveway, one on the backyard or rear door, and one on each side entrance that people actually use.' },
      { type: 'p', text: 'Count your entry points rather than your square footage. A camera is most useful where someone would actually approach the house: the front door, the driveway, a side gate, a back door or patio door, and the garage.' },
      { type: 'h2', text: 'How many cameras for a detached house?' },
      { type: 'answer', text: 'A detached house usually needs a video doorbell and three to four outdoor cameras: driveway, backyard, and one for each side of the house that has a gate or door.' },
      { type: 'p', text: 'Detached homes in places like [Vaughan](/service-areas/vaughan), [Markham](/service-areas/markham) and [Richmond Hill](/service-areas/richmond-hill) often have a two-car driveway and two side yards. If cars are parked outside, a [driveway camera](/driveway-camera-installation) angled to see faces and plates matters most.' },
      { type: 'h2', text: 'How many cameras for a semi-detached house?' },
      { type: 'answer', text: 'A semi-detached house usually needs a video doorbell and two to three outdoor cameras, because one side of the house is the shared wall with your neighbour.' },
      { type: 'p', text: 'On semis in [Mississauga](/service-areas/mississauga), [Brampton](/service-areas/brampton) and [Toronto](/service-areas/toronto), the open side yard and the backyard are the usual weak spots. Aim cameras along your own side of the property line so you are not recording the neighbour’s yard.' },
      { type: 'h2', text: 'How many cameras for a townhouse?' },
      { type: 'answer', text: 'A townhouse usually needs a video doorbell and one or two cameras: one for the front or garage, and one for the back patio or rear entrance.' },
      { type: 'p', text: 'In a condo townhouse complex, check the rules and get written permission before anything is mounted on the outside of your unit.' },
      { type: 'h2', text: 'Is a video doorbell enough on its own?' },
      { type: 'answer', text: 'A video doorbell is enough if your main worry is the front door and parcels. It won’t see the driveway, side gates or backyard, which is why most homes add at least one outdoor camera.' },
      { type: 'p', text: 'Read more about [video doorbell installation](/services/video-doorbell-installation), or use the [system builder](/build-your-system), which suggests a starting count from the size of your home.' },
      { type: 'h2', text: 'Where should outdoor cameras be mounted?' },
      { type: 'answer', text: 'Mount outdoor cameras about 2.5 to 3 metres high, under an eave if possible, angled across the path people walk and within a strong Wi-Fi signal.' },
      { type: 'list', items: [
        'About 2.5–3 metres high: high enough to be hard to grab, low enough to see faces rather than the tops of heads',
        'Under an eave or soffit where possible, to keep snow and rain off the lens',
        'Angled across the path people walk, not straight down it, for clearer faces',
        'Within reach of a strong Wi-Fi signal (we test it before drilling)',
      ] },
    ],
    faqs: [
      { q: 'Should I put a camera inside the house too?', a: 'An indoor camera near the main entrance or living area is useful for checking on pets or an empty house. Many people turn it off or use a privacy mode when they are home.' },
      { q: 'Can I start with one camera and add more later?', a: 'Yes. Battery and wireless cameras are easy to add later, and extra cameras added on the same visit cost less than separate visits.' },
    ],
  },
  {
    slug: 'battery-security-cameras-in-winter',
    title: 'Do battery security cameras work in a Canadian winter?',
    description:
      'How cold weather affects battery-powered security cameras and video doorbells in Ontario, how to keep them charged, and when a solar panel or wired power makes sense.',
    summary: 'What cold does to camera batteries, and simple ways to keep cameras recording until spring.',
    published: '2026-12-22',
    readingMinutes: 5,
    topic: 'Cameras',
    related: ['security-camera-installation', 'troubleshooting-and-support', 'video-doorbell-installation'],
    about: ['securityCamera', 'lithiumIonBattery'],
    mentions: ['videoDoorbell', 'wifi'],
    body: [
      { type: 'h2', text: 'Do battery cameras stop working in the cold?' },
      { type: 'answer', text: 'Most battery cameras keep working through an Ontario winter, but their batteries drain faster in the cold, so expect to recharge more often between December and March.' },
      { type: 'p', text: 'Camera batteries are usually lithium-ion. In freezing temperatures they deliver less of their stored energy, so the same camera can need charging noticeably sooner than in summer. Each model has its own operating temperature range, listed on the manufacturer’s spec sheet: check it before mounting a camera somewhere fully exposed to wind.' },
      { type: 'h2', text: 'Can I charge a camera battery outside in winter?' },
      { type: 'answer', text: 'Bring the battery or camera inside to charge it at room temperature. Many manufacturers advise against charging lithium-ion batteries below freezing, so check your manual.' },
      { type: 'p', text: 'Let a cold battery warm up indoors for a little while before plugging it in. A spare battery, where your model takes one, means the camera is never offline while one charges.' },
      { type: 'h2', text: 'Does a solar panel help in winter?' },
      { type: 'answer', text: 'A solar panel helps, but winter days are short and panels covered in snow produce almost nothing, so treat solar as a top-up rather than a guarantee.' },
      { type: 'p', text: 'Face the panel south where you can, angle it steeply so snow slides off, and keep it within reach so you can brush it off after a storm.' },
      { type: 'h2', text: 'How do I stop snow and frost blocking the camera?' },
      { type: 'answer', text: 'Mount cameras under an eave or soffit, keep them out of the glare of porch lights, and wipe the lens gently with a dry cloth after storms.' },
      { type: 'list', items: [
        'Mount under an eave or soffit so falling snow doesn’t build up on the lens',
        'Avoid pointing the camera straight at a porch light, which makes frost and snowflakes glare at night',
        'Wipe the lens with a soft dry cloth rather than scraping it',
        'Turn down motion sensitivity a little on snowy nights if falling snow triggers too many alerts',
      ] },
      { type: 'h2', text: 'My camera keeps going offline in winter. Is it the battery?' },
      { type: 'answer', text: 'Often it is a weak battery combined with weak Wi-Fi: a camera on a poor signal works harder to stay connected, which drains a cold battery even faster.' },
      { type: 'p', text: 'Our [troubleshooting service](/services/troubleshooting-and-support) checks the signal at each camera and the settings that drain batteries. If you are choosing new cameras, compare [battery and wired cameras](/resources/battery-vs-wired-security-cameras) first.' },
    ],
    faqs: [
      { q: 'Are video doorbells affected by cold too?', a: 'Battery video doorbells are affected the same way. Wired doorbells that run on the existing doorbell wiring avoid the battery problem.' },
      { q: 'Should I take outdoor cameras down for the winter?', a: 'No. Winter, with short days and holiday travel, is when cameras are most useful. Just plan to recharge more often.' },
    ],
  },
  {
    slug: 'home-security-cameras-and-privacy',
    title: 'Where to point home security cameras without invading your neighbours’ privacy',
    description:
      'How to aim home security cameras and video doorbells in Ontario so they protect your property without recording neighbours, plus how to keep connected cameras from being hacked.',
    summary: 'Aiming, masking and account security, so your cameras protect you without causing problems.',
    published: '2026-12-22',
    readingMinutes: 5,
    topic: 'Privacy',
    related: ['security-camera-installation', 'video-doorbell-installation', 'troubleshooting-and-support'],
    about: ['privacy', 'securityCamera'],
    mentions: ['videoDoorbell', 'wifi'],
    sources: [
      { name: 'Office of the Privacy Commissioner of Canada: Tips for securing web-connected cameras', url: 'https://www.priv.gc.ca/en/privacy-topics/information-and-advice-for-individuals/online-services/gd_wcc_202211/' },
    ],
    body: [
      { type: 'note', text: 'This is general information, not legal advice. If you have a specific dispute with a neighbour or landlord, get advice for your situation.' },
      { type: 'h2', text: 'Where should home security cameras point?' },
      { type: 'answer', text: 'Point cameras at your own property: your doors, driveway, side gates and yard. Keep neighbours’ windows, yards and doors out of the frame as much as you can.' },
      { type: 'p', text: 'A camera that covers your own space protects you just as well as one that sweeps the whole street, and it is far less likely to cause friction with the people next door. On a [semi-detached house](/resources/how-many-security-cameras-does-a-house-need), that usually means aiming along your side of the property line rather than across it.' },
      { type: 'h2', text: 'What if a camera can’t avoid a neighbour’s property?' },
      { type: 'answer', text: 'Use the privacy-zone or activity-zone setting in the camera’s app to black out or ignore the part of the image that shows your neighbour’s property.' },
      { type: 'p', text: 'Most major brands, including [Ring](/installation/ring), [Google Nest](/installation/google-nest) and [Reolink](/installation/reolink), have some form of privacy or activity zones. We set these up as part of every [camera installation](/services/security-camera-installation).' },
      { type: 'h2', text: 'Is audio recording different from video?' },
      { type: 'answer', text: 'Many cameras record sound as well as video, and sound often picks up conversations beyond your property. If you don’t need it, turn audio recording off in the app.' },
      { type: 'h2', text: 'How do I stop my cameras from being hacked?' },
      { type: 'answer', text: 'Change any default password, turn on two-factor authentication, and keep the app and camera firmware up to date. The Privacy Commissioner of Canada gives the same core advice for web-connected cameras.' },
      { type: 'list', items: [
        'Create the camera account in your own name, with a strong password you don’t use anywhere else',
        'Turn on two-factor authentication in the manufacturer’s app',
        'Install firmware and app updates when they are offered',
        'Share access through the app’s family or shared-user feature instead of sharing your password',
        'Check that outdoor views don’t reveal things you would rather keep private, as the [Privacy Commissioner’s tips](https://www.priv.gc.ca/en/privacy-topics/information-and-advice-for-individuals/online-services/gd_wcc_202211/) suggest',
      ] },
    ],
    faqs: [
      { q: 'Do I need to tell neighbours I installed cameras?', a: 'It isn’t usually required for cameras covering your own home, but a quick friendly word, and showing them the camera only covers your property, prevents most disputes.' },
      { q: 'Can you set up privacy zones on cameras I already have?', a: 'Yes. Our troubleshooting and setup visit can re-aim cameras and set privacy zones on equipment you already own.' },
    ],
  },
  {
    slug: 'gta-home-security-checklist',
    title: 'A home security checklist for GTA homeowners',
    description:
      'A practical home security checklist for Toronto and GTA homeowners: doors and locks, lighting, cameras, alarms, driveway and car-theft habits, and holiday travel, based on Toronto Police advice.',
    summary: 'Locks, lights, cameras and habits that make a home a harder target, drawing on Toronto Police crime prevention advice.',
    published: '2026-12-22',
    readingMinutes: 7,
    topic: 'Home security',
    related: ['security-camera-installation', 'wireless-alarm-installation', 'video-doorbell-installation'],
    about: ['homeSecurity', 'burglary'],
    mentions: ['motorVehicleTheft', 'securityCamera', 'securityAlarm', 'videoDoorbell', 'gta'],
    sources: [
      { name: 'Toronto Police Service: Break & Enter Prevention', url: 'https://www.tps.ca/crime-prevention/break-and-enter-prevention/' },
      { name: 'Toronto Police Service: Home Security', url: 'https://www.tps.ca/crime-prevention/home-security/' },
      { name: 'Toronto Police Service: Auto Crimes', url: 'https://www.tps.ca/crime-prevention/auto-crimes-1/' },
      { name: 'Toronto Police Service: Holiday Safety & Travel Tips', url: 'https://www.tps.ca/crime-prevention/holiday-safety-travel-tips/' },
      { name: 'Toronto Police Service: Crime Prevention Through Environmental Design', url: 'https://www.tps.ca/crime-prevention/crime-prevention-through-environmental-design/' },
    ],
    body: [
      { type: 'p', text: 'Cameras and alarms work best on top of the basics. This checklist puts the two together, drawing on the [Toronto Police Service’s home security advice](https://www.tps.ca/crime-prevention/home-security/).' },
      { type: 'h2', text: 'What is the most important home security step?' },
      { type: 'answer', text: 'Lock every door and window, including the door from the garage, and make the house look lived-in when you are away. The Toronto Police Service notes that many residential break-ins happen during the day while people are out.' },
      { type: 'h2', text: 'Doors, windows and locks' },
      { type: 'list', items: [
        'A good-quality deadbolt on every exterior door, including the door from the garage into the house',
        'A security strike plate fixed with long screws that reach the wall framing',
        'A bar, lock or wooden dowel in the track of sliding patio doors',
        'No spare key hidden outside: leave one with a trusted neighbour instead',
      ] },
      { type: 'p', text: 'Source: [Toronto Police Service, Break & Enter Prevention](https://www.tps.ca/crime-prevention/break-and-enter-prevention/).' },
      { type: 'h2', text: 'Lighting and the outside of the house' },
      { type: 'list', items: [
        'Motion-activated lights over doors and pointed at the driveway',
        'Timers on indoor lights when you are away, set to change at different times',
        'Trimmed shrubs near doors and windows, and ladders and bins stored where they can’t be used to climb',
      ] },
      { type: 'p', text: 'Toronto Police can also arrange a free [Crime Prevention Through Environmental Design (CPTED)](https://www.tps.ca/crime-prevention/crime-prevention-through-environmental-design/) assessment through your local division.' },
      { type: 'h2', text: 'Do security cameras and alarms actually help?' },
      { type: 'answer', text: 'Toronto Police recommend a home security system and cameras as part of protecting your home and car, alongside good locks and exterior lighting. Visible cameras and a video doorbell also show that the home is watched.' },
      { type: 'list', items: [
        'A [video doorbell](/services/video-doorbell-installation) at the front door, for visitors and parcels',
        'Outdoor [security cameras](/services/security-camera-installation) on the driveway, backyard and side gates',
        'A [wireless alarm](/services/wireless-alarm-installation) set to "stay" at night and "away" when you go out',
        'Phone alerts set up for everyone in the household, so someone always sees them',
      ] },
      { type: 'h2', text: 'Protecting your car in the driveway' },
      { type: 'answer', text: 'Park in the garage if you can, keep the driveway well lit, and consider a visible steering-wheel lock. A [driveway camera](/driveway-camera-installation) records what happens and alerts your phone.' },
      { type: 'p', text: 'The [Toronto Police auto crimes page](https://www.tps.ca/crime-prevention/auto-crimes-1/) also suggests keeping garage doors closed and locked and never leaving a spare key in the car.' },
      { type: 'h2', text: 'Before you travel' },
      { type: 'list', items: [
        'Don’t announce trips on social media until you are home',
        'Ask a neighbour to collect parcels and flyers, and to clear snow if you are away for a while',
        'Check that cameras are charged and alerts work before you leave',
        'Share camera access with a trusted neighbour or family member who can check in',
      ] },
      { type: 'p', text: 'More ideas: [Toronto Police holiday safety and travel tips](https://www.tps.ca/crime-prevention/holiday-safety-travel-tips/).' },
    ],
    faqs: [
      { q: 'What should I do if I come home and think there has been a break-in?', a: 'Don’t go inside. Go somewhere safe and call 9-1-1, and don’t touch anything until police have been through the house. This is Toronto Police Service advice.' },
      { q: 'Do I need professional monitoring?', a: 'Not necessarily. Self-monitored alarms and cameras alert your phone directly with no monthly monitoring fee. Knock Twice installs self-monitored systems.' },
    ],
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
