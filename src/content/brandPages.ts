/**
 * BRAND INSTALLATION PAGES — one page per brand at /installation/<slug>.
 *
 * Each page is written for that brand on purpose (search engines ignore pages
 * that only swap a name). Only list brands we actually install, and only make
 * statements that are true for the battery / Wi-Fi equipment we work with:
 * we do not install wired PoE/NVR systems or do electrical work.
 */

export type BrandPage = {
  slug: string;
  brand: string;
  /** What we install for this brand, used in the H1 and title. */
  products: string;
  title: string;
  description: string;
  intro: string;
  weSetUp: string[];
  goodToKnow: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
};

export const brandPages: BrandPage[] = [
  {
    slug: 'ring',
    brand: 'Ring',
    products: 'Doorbell & Camera Installation',
    title: 'Ring Doorbell & Camera Installation in Toronto & the GTA',
    description:
      'Ring video doorbell, camera and Ring Alarm installation in Toronto and the GTA. Bought it already? We install it. Set up in the Ring app and tested.',
    intro:
      'Ring is one of the most common boxes we find waiting in a hallway closet. The doorbell itself is simple, but getting the height, angle, Wi-Fi signal, chime and motion settings right is what decides whether it is useful or just annoying. We install the Ring equipment you already bought, or help you choose and supply what you need.',
    weSetUp: [
      'Battery Ring video doorbells, mounted at the right height and angle (with a wedge or corner kit if your door needs one)',
      'Ring battery and solar outdoor cameras and spotlight cameras',
      'Ring Chime so you hear the doorbell anywhere in the house',
      'Ring Alarm base station, keypad, contact and motion sensors',
      'The Ring app on every phone in the house, with shared access for family',
      'Motion zones, privacy zones and alert settings so you are not pinged by every passing car',
    ],
    goodToKnow: [
      {
        title: 'Saving video needs a Ring plan',
        body: 'Ring devices show live view and alerts on their own, but recording and replaying past video needs a Ring Protect subscription. We explain what you get with and without it, and the plan itself is between you and Ring.',
      },
      {
        title: 'The doorbell needs good Wi-Fi at the door',
        body: 'Front doors are often the weakest Wi-Fi spot in a home. We test the signal where the doorbell goes before we mount it. If it is weak, Ring Chime Pro or a mesh point can help, and we will tell you before going further.',
      },
      {
        title: 'Battery, not wiring',
        body: 'We install battery Ring doorbells and cameras, and solar panels to keep them charged. We do not do hardwired doorbell transformer or electrical work.',
      },
    ],
    faqs: [
      {
        q: 'I bought a Ring doorbell at Costco. Can you install it?',
        a: 'Yes. Tell us the model when you request an estimate. We bring the mounting hardware, check the Wi-Fi at the door, mount it, set it up in the Ring app and test it with you.',
      },
      {
        q: 'Can you add Ring cameras to a doorbell I already have?',
        a: 'Yes. New cameras, chimes and alarm sensors join the same Ring account, so everything shows up together in the app.',
      },
      {
        q: 'Does the Ring doorbell work in a Toronto winter?',
        a: 'Ring doorbells are built for outdoor use, but cold weather drains batteries faster. Expect to recharge more often in winter. A spare battery or a solar charger on a sunny spot helps.',
      },
    ],
  },
  {
    slug: 'google-nest',
    brand: 'Google Nest',
    products: 'Doorbell & Camera Installation',
    title: 'Google Nest Doorbell & Camera Installation in Toronto & the GTA',
    description:
      'Google Nest doorbell and Nest Cam installation in Toronto and the GTA. We mount, connect and set everything up in the Google Home app, with alerts and activity zones.',
    intro:
      'If your home already runs on Google, a Nest doorbell and Nest Cams fit right in: they show up in the Google Home app and on Nest displays. We install the Nest equipment you have, or help you choose and supply it, and set it up so the alerts you get are the ones you care about.',
    weSetUp: [
      'Battery Google Nest Doorbells, positioned for a clear view of faces and packages',
      'Battery Nest Cams for outdoor and indoor use, on their magnetic or screw mounts',
      'Nest Cam with floodlight for driveways and dark corners, where it suits your home',
      'The Google Home app on each phone, with household members invited',
      'Activity zones, familiar-face and package alerts where your device and plan support them',
      'Doorbell announcements on Nest speakers and displays you already own',
    ],
    goodToKnow: [
      {
        title: 'Video history depends on Nest Aware',
        body: 'Nest devices record a short history of events on their own, and a Nest Aware subscription adds longer history and extra features. We walk you through the difference so you can decide.',
      },
      {
        title: 'Everything lives in the Google Home app',
        body: 'We set the devices up under the right Google account, add the people who should see them, and make sure the doorbell and cameras are grouped by room so they are easy to find.',
      },
      {
        title: 'Battery, not wiring',
        body: 'We install the battery versions of Nest doorbells and cameras. Wired models need a transformer or electrical work, which we do not do.',
      },
    ],
    faqs: [
      {
        q: 'Can you move my Nest cameras to a better spot?',
        a: 'Yes. Repositioning cameras that miss the action is a common job. We look at what you want to see, move the mount and adjust the zones.',
      },
      {
        q: 'Will a Nest Doorbell work with my existing chime?',
        a: 'The battery Nest Doorbell rings through your phone and Nest speakers or displays. Using an old wired chime needs wiring work, which we do not do, so we will talk through the options.',
      },
      {
        q: 'Do you set up Nest on more than one phone?',
        a: 'Yes. We invite everyone in the household to the home in Google Home so they get alerts and live view on their own phones.',
      },
    ],
  },
  {
    slug: 'reolink',
    brand: 'Reolink',
    products: 'Camera Installation',
    title: 'Reolink Camera Installation in Toronto & the GTA',
    description:
      'Reolink battery and Wi-Fi camera installation in Toronto and the GTA. Local recording to SD card or a Reolink Home Hub, solar panels and app setup, done properly.',
    intro:
      'Reolink is popular with people who want to record at home instead of paying a monthly fee. Its battery and solar cameras are great value, but they need careful placement and good Wi-Fi to work well. We install the Reolink cameras you bought, or help you choose and supply them.',
    weSetUp: [
      'Reolink battery and solar cameras, including models with a built-in spotlight',
      'Reolink solar panels angled for winter sun so cameras stay charged',
      'Local recording on microSD cards or a Reolink Home Hub',
      'The Reolink app on each phone, with person and vehicle alerts where supported',
      'Detection zones that ignore the street, trees and neighbours’ yards',
      'Reolink video doorbells (battery or Wi-Fi models that need no new wiring)',
    ],
    goodToKnow: [
      {
        title: 'Recording at home, no monthly fee required',
        body: 'Most Reolink cameras save video to a microSD card or a Home Hub at home. We fit the card or hub, check that recordings save, and show you how to find a clip quickly.',
      },
      {
        title: 'Solar works, but placement matters',
        body: 'In a Toronto winter the sun sits low and snow can cover a panel. We angle panels to catch as much winter sun as possible and tell you honestly when a spot is too shaded to keep up.',
      },
      {
        title: 'We don’t install wired PoE systems',
        body: 'Reolink also sells wired PoE camera kits with recorders. Those need cables run through walls, which we do not do. We install Reolink’s battery and Wi-Fi models.',
      },
    ],
    faqs: [
      {
        q: 'I bought a Reolink kit online. Can you install it?',
        a: 'Yes, if it is a battery or Wi-Fi kit. Send us the model when you request an estimate and we will confirm it suits where you want the cameras.',
      },
      {
        q: 'Can I see my Reolink cameras when I’m away from home?',
        a: 'Yes. We set up the Reolink app so you can watch live and play back recordings from anywhere with an internet connection.',
      },
      {
        q: 'How long will the batteries last?',
        a: 'It depends on how much motion the camera sees and on the weather. A camera facing a busy street drains faster. Solar panels and tight detection zones make a big difference, and we set both up.',
      },
    ],
  },
  {
    slug: 'eufy',
    brand: 'eufy',
    products: 'Camera & Doorbell Installation',
    title: 'eufy Camera & Doorbell Installation in Toronto & the GTA',
    description:
      'eufy camera, eufyCam, video doorbell and HomeBase installation in Toronto and the GTA. Local storage set up, cameras placed and paired, alerts tuned in the eufy app.',
    intro:
      'eufy cameras usually come with a HomeBase that stores video at home, which is why many people choose them. Pairing, placement and the HomeBase location all affect how well the system works. We install eufy equipment you already own, or help you choose and supply it.',
    weSetUp: [
      'eufyCam battery and solar cameras, paired to your HomeBase',
      'The HomeBase placed where it reaches every camera and is connected to your router',
      'eufy battery video doorbells and their chimes',
      'Indoor eufy cameras for entrances, pets and kids',
      'The eufy Security app on each phone, with family access',
      'Detection zones and person alerts tuned to cut false alarms',
    ],
    goodToKnow: [
      {
        title: 'The HomeBase is the heart of the system',
        body: 'Cameras talk to the HomeBase, not just your router. Where it sits matters. We place it to reach every camera and test the signal from each mounting spot.',
      },
      {
        title: 'Local storage, so check the space',
        body: 'Video is kept on the HomeBase or the camera. We show you how much space you have, how long clips are kept and how to save an important clip before it is overwritten.',
      },
      {
        title: 'Battery, not wiring',
        body: 'We install battery and plug-in eufy devices. Wired doorbells and PoE systems need electrical or cabling work, which we do not do.',
      },
    ],
    faqs: [
      {
        q: 'Can you add more cameras to my existing eufy system?',
        a: 'Yes. New cameras pair to the HomeBase you already have, as long as it supports them. We check compatibility before the visit.',
      },
      {
        q: 'My eufy camera keeps going offline. Can you fix it?',
        a: 'Usually, yes. Offline cameras are most often a signal or placement problem between the camera and the HomeBase. That is part of our troubleshooting service.',
      },
      {
        q: 'Do I need a subscription for eufy?',
        a: 'Most eufy systems record at home without one. eufy also offers optional cloud plans, and we explain what they add so you can decide.',
      },
    ],
  },
  {
    slug: 'arlo',
    brand: 'Arlo',
    products: 'Camera Installation',
    title: 'Arlo Camera Installation in Toronto & the GTA',
    description:
      'Arlo wire-free camera and video doorbell installation in Toronto and the GTA. Mounted, paired, charged and set up in the Arlo app with alerts that make sense.',
    intro:
      'Arlo’s wire-free cameras are easy to put up and easy to take down for charging, which is exactly why placement deserves some thought. We install Arlo cameras and doorbells you already own, or help you choose and supply them, and set them up so they cover what matters.',
    weSetUp: [
      'Arlo wire-free outdoor cameras on secure mounts, high enough to be hard to grab',
      'Arlo battery video doorbells and chimes',
      'Arlo solar panels and charging accessories',
      'Arlo base stations or SmartHubs where your kit includes one',
      'The Arlo Secure app on each phone, with shared users',
      'Activity zones and smart alerts where your plan supports them',
    ],
    goodToKnow: [
      {
        title: 'Many Arlo features need Arlo Secure',
        body: 'Arlo cameras give live view without a plan, but cloud recording and smart alerts generally need an Arlo Secure subscription. We explain the options; the plan is between you and Arlo.',
      },
      {
        title: 'Easy to remove means easy to steal',
        body: 'Arlo’s magnetic mounts are convenient for charging. Outdoors, we use the screw mounts or place cameras out of reach, and point out spots where a security mount is worth it.',
      },
      {
        title: 'Battery, not wiring',
        body: 'We install wire-free and plug-in Arlo devices. Wired doorbells need electrical work, which we do not do.',
      },
    ],
    faqs: [
      {
        q: 'Can you install the Arlo kit I got as a gift?',
        a: 'Yes. Tell us the model and how many cameras are in the box, and we will plan where they should go before we arrive.',
      },
      {
        q: 'How often will I need to charge my Arlo cameras?',
        a: 'It varies with activity and temperature, and cold weather shortens battery life. Solar panels and sensible motion settings cut down how often you charge.',
      },
      {
        q: 'Can Arlo cameras watch my driveway at night?',
        a: 'Yes. Many Arlo cameras have colour night vision or a built-in spotlight. See our driveway camera page for how we place cameras for car theft concerns.',
      },
    ],
  },
  {
    slug: 'lorex',
    brand: 'Lorex',
    products: 'Wire-Free & Wi-Fi Camera Installation',
    title: 'Lorex Wire-Free & Wi-Fi Camera Installation in Toronto & the GTA',
    description:
      'Lorex wire-free, Wi-Fi camera and battery video doorbell installation in Toronto and the GTA. Placement, local recording and the Lorex app set up and tested.',
    intro:
      'Lorex sells everything from wired camera systems to wire-free and Wi-Fi cameras. We install the Lorex models that run on batteries or plug into an outlet, set up local recording and the Lorex app, and make sure every camera actually covers what you bought it for.',
    weSetUp: [
      'Lorex wire-free battery cameras and their recorder or hub',
      'Lorex Wi-Fi cameras that plug into a nearby outlet',
      'Lorex battery video doorbells',
      'Local recording to the hub, recorder or microSD card, checked before we leave',
      'The Lorex app on each phone, with shared access',
      'Motion and person detection zones that ignore the street',
    ],
    goodToKnow: [
      {
        title: 'Check which kind of Lorex system you have',
        body: 'Many Lorex boxes at big-box stores are wired systems that need cables run through walls to each camera. We don’t do that wiring. Send us the model number and we will tell you straight away whether it is one we install.',
      },
      {
        title: 'Local recording is the strength',
        body: 'Lorex systems usually record at home. We confirm that recordings save, set how long they are kept and show you how to export a clip for police or insurance.',
      },
      {
        title: 'Battery, not wiring',
        body: 'We install wire-free and plug-in Lorex devices only, with no electrical work.',
      },
    ],
    faqs: [
      {
        q: 'I bought a Lorex system at Costco. Can you install it?',
        a: 'If it is a wire-free or Wi-Fi system, yes. If it is a wired system with a recorder and long cables, that needs cabling work we do not do. Send us the model number first.',
      },
      {
        q: 'Can you add a Lorex doorbell to my Lorex cameras?',
        a: 'Often, yes. Many Lorex doorbells can be added to the same app as your cameras. We check compatibility with your existing system first.',
      },
      {
        q: 'Can you fix my Lorex app that stopped showing cameras?',
        a: 'Usually. Lost connections, forgotten passwords and app updates are common problems, and sorting them out is part of our troubleshooting service.',
      },
    ],
  },
];

export const getBrandPage = (slug: string) => brandPages.find((b) => b.slug === slug);
export const brandPageHref = (slug: string) => `/installation/${slug}`;
