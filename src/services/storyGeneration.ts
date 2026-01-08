import { OnboardingAnswers } from '@prisma/client';
import logger from '../config/logger';

export interface Moment {
  caption: string;
  imagePrompt: string;
}

/**
 * Generate 30 moments based on onboarding answers
 */
export function generateStoryMoments(answers: OnboardingAnswers): Moment[] {
  const moments: Moment[] = [];
  
  // Extract key information
  const userAge = answers.userAge || 25;
  const partnerAge = answers.partnerAge || 25;
  const cityType = answers.currentCityType || 'Big City';
  const relationshipStatus = answers.relationshipStatus || 'Just met';
  const weddingPreference = answers.weddingPreference || 'Civil';
  const travelDestinations = answers.travelDestinations || [];
  const hobbies = answers.sharedHobbies || [];
  const cuisines = answers.cuisines || [];
  const holidays = answers.holidays || [];
  const milestones = answers.selectedMilestones || [];
  const childrenAmount = answers.childrenAmount || '0';
  const pets = answers.pets || 'No pets';
  const lifestyle = answers.dreamLifestyle || 'Comfortable';

  // Timeline structure: 30 moments spanning several years
  const timelineYears = 5; // 5-year timeline
  const momentsPerYear = 6;

  // Year 1: Early relationship (moments 0-5)
  if (moments.length < 6) {
    moments.push({
      caption: `You first met in ${cityType}. The spark was instant, and you both knew something special was beginning.`,
      imagePrompt: `A romantic first meeting scene in ${cityType}, two people in their ${userAge}s, warm lighting, candid moment, photorealistic style`,
    });
    
    moments.push({
      caption: `Your first date was unforgettable. ${cuisines.length > 0 ? `You discovered your shared love for ${cuisines[0]} cuisine.` : 'The conversation flowed effortlessly.'}`,
      imagePrompt: `A romantic first date, two people in their ${userAge}s enjoying ${cuisines[0] || 'dinner'}, cozy restaurant atmosphere, warm lighting, photorealistic`,
    });

    if (hobbies.length > 0) {
      moments.push({
        caption: `You started ${hobbies[0]} together. It became your favorite shared activity and a way to connect on a deeper level.`,
        imagePrompt: `Two people in their ${userAge}s ${hobbies[0]}, happy and active, beautiful outdoor setting, natural lighting, photorealistic`,
      });
    }

    moments.push({
      caption: `Your first ${holidays.length > 0 ? holidays[0] : 'holiday'} together. Celebrating traditions became a new joy in your relationship.`,
      imagePrompt: `Two people celebrating ${holidays[0] || 'a holiday'} together, cozy home setting, warm festive atmosphere, photorealistic`,
    });

    moments.push({
      caption: `You had your first disagreement, but you ${answers.conflictResolution || 'talked calmly'} through it. It made your bond stronger.`,
      imagePrompt: `Two people having a calm conversation, resolving conflict, intimate setting, emotional connection, photorealistic`,
    });

    moments.push({
      caption: `You realized you were falling in love. Every moment together felt like a gift.`,
      imagePrompt: `A tender romantic moment, two people in their ${userAge}s, soft lighting, intimate atmosphere, love and connection, photorealistic`,
    });
  }

  // Year 2: Deepening relationship (moments 6-11)
  if (moments.length < 12) {
    if (milestones.includes('Proposal')) {
      moments.push({
        caption: `The proposal was perfect. You said yes, and your future together began to take shape.`,
        imagePrompt: `A romantic proposal scene, one person on one knee, beautiful setting, emotional moment, photorealistic`,
      });
    }

    if (travelDestinations.length > 0) {
      moments.push({
        caption: `Your first big trip together to ${travelDestinations[0]}. The adventure brought you closer than ever.`,
        imagePrompt: `Two people traveling in ${travelDestinations[0]}, happy and adventurous, beautiful landscape, photorealistic`,
      });
    }

    moments.push({
      caption: `You moved in together. Creating your first home was an exciting new chapter.`,
      imagePrompt: `Two people moving into a new home together, unpacking boxes, happy and excited, cozy interior, photorealistic`,
    });

    if (pets === 'Plan' || pets === 'Have') {
      moments.push({
        caption: `You ${pets === 'Have' ? 'adopted' : 'planned to adopt'} your first pet together. It became a beloved member of your family.`,
        imagePrompt: `Two people with a pet, happy family moment, cozy home, warm lighting, photorealistic`,
      });
    }

    moments.push({
      caption: `You celebrated another year together. Your love had grown deeper and more meaningful.`,
      imagePrompt: `Two people celebrating an anniversary, romantic dinner, candles, intimate setting, photorealistic`,
    });

    moments.push({
      caption: `You started planning your future together. Dreams of ${lifestyle} life began to feel real.`,
      imagePrompt: `Two people planning together, looking at plans or maps, hopeful and excited, cozy setting, photorealistic`,
    });
  }

  // Year 3: Wedding & Commitment (moments 12-17)
  if (moments.length < 18) {
    if (milestones.includes('Wedding')) {
      moments.push({
        caption: `Your ${weddingPreference} wedding was beautiful. Surrounded by loved ones, you committed to forever.`,
        imagePrompt: `A ${weddingPreference} wedding ceremony, two people getting married, beautiful venue, emotional moment, photorealistic`,
      });
    }

    moments.push({
      caption: `Your honeymoon was magical. ${travelDestinations.length > 1 ? `Exploring ${travelDestinations[1]} together created memories that would last a lifetime.` : 'The time alone together was everything you dreamed of.'}`,
      imagePrompt: `A romantic honeymoon scene, two newlyweds, beautiful destination, happy and in love, photorealistic`,
    });

    if (milestones.includes('First Home')) {
      moments.push({
        caption: `You bought your first home together. It was the perfect place to build your life.`,
        imagePrompt: `Two people in front of their new home, holding keys, happy and proud, beautiful house, photorealistic`,
      });
    }

    moments.push({
      caption: `You settled into married life. Every day brought new joys and shared experiences.`,
      imagePrompt: `Two people in their home, everyday life, cozy and happy, warm domestic scene, photorealistic`,
    });

    if (holidays.length > 1) {
      moments.push({
        caption: `You established your own traditions. ${holidays[1]} became a special time for just the two of you.`,
        imagePrompt: `Two people celebrating ${holidays[1]}, creating traditions, cozy home, warm atmosphere, photorealistic`,
      });
    }

    moments.push({
      caption: `You supported each other's careers. ${answers.userProfession || 'Your work'} and ${answers.partnerProfession || 'their work'} flourished with love and encouragement.`,
      imagePrompt: `Two people supporting each other professionally, working together or celebrating success, modern setting, photorealistic`,
    });
  }

  // Year 4: Family Growth (moments 18-23)
  if (moments.length < 24) {
    if (milestones.includes('Pregnancy') && childrenAmount !== '0') {
      moments.push({
        caption: `You found out you were expecting. The news filled you both with overwhelming joy and anticipation.`,
        imagePrompt: `A pregnancy announcement moment, two people happy and excited, emotional scene, warm lighting, photorealistic`,
      });
    }

    if (milestones.includes('Birth') && childrenAmount !== '0') {
      moments.push({
        caption: `Your child was born. Holding your baby for the first time, you felt a love you never knew was possible.`,
        imagePrompt: `Two new parents holding their newborn baby, emotional and happy, hospital or home setting, photorealistic`,
      });
    }

    if (childrenAmount !== '0') {
      moments.push({
        caption: `You became parents. Every day brought new discoveries and endless love.`,
        imagePrompt: `Two parents with their child, happy family moment, cozy home, warm and loving atmosphere, photorealistic`,
      });

      moments.push({
        caption: `Your first family vacation. Creating memories with your child was the greatest adventure yet.`,
        imagePrompt: `A family of three on vacation, happy parents with child, beautiful destination, joyful moment, photorealistic`,
      });
    }

    moments.push({
      caption: `You celebrated milestones together. Each achievement felt sweeter because you shared it.`,
      imagePrompt: `Two people celebrating a milestone, happy and proud, warm setting, photorealistic`,
    });

    if (travelDestinations.length > 2) {
      moments.push({
        caption: `You continued to explore the world together. ${travelDestinations[2]} was another chapter in your adventure.`,
        imagePrompt: `Two people traveling in ${travelDestinations[2]}, exploring together, beautiful landscape, photorealistic`,
      });
    }

    moments.push({
      caption: `You built a life of ${lifestyle} comfort. Your dreams were becoming reality, one day at a time.`,
      imagePrompt: `Two people in their ${lifestyle} home, comfortable and happy, beautiful interior, warm lighting, photorealistic`,
    });
  }

  // Year 5: Future & Growth (moments 24-29)
  while (moments.length < 30) {
    const remaining = 30 - moments.length;
    
    if (childrenAmount !== '0' && moments.length < 28) {
      moments.push({
        caption: `Watching your child grow brought you closer. Parenting together strengthened your bond in ways you never imagined.`,
        imagePrompt: `A happy family, parents with growing child, playing or learning together, warm family moment, photorealistic`,
      });
    }

    if (hobbies.length > 1 && moments.length < 29) {
      moments.push({
        caption: `You continued to enjoy ${hobbies[1]} together. Shared passions kept your relationship vibrant and alive.`,
        imagePrompt: `Two people enjoying ${hobbies[1]}, active and happy, beautiful setting, photorealistic`,
      });
    }

    if (cuisines.length > 1 && moments.length < 30) {
      moments.push({
        caption: `You became regulars at your favorite ${cuisines[1]} restaurant. Food became another language of love.`,
        imagePrompt: `Two people at a restaurant, enjoying ${cuisines[1]} cuisine, happy and relaxed, cozy atmosphere, photorealistic`,
      });
    }

    // Fill remaining with general relationship moments
    while (moments.length < 30) {
      moments.push({
        caption: `Your love story continued to unfold. Every day together was a new adventure, filled with laughter, support, and endless love.`,
        imagePrompt: `Two people in their ${userAge + 4}s, happy and in love, beautiful setting, warm lighting, photorealistic`,
      });
    }
  }

  logger.info('Generated 30 story moments', { userId: answers.userId });
  return moments.slice(0, 30);
}

