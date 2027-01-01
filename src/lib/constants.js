/**
 * Constants mirrored from PostgreSQL enums in supabase/migrations/.
 * Keep in sync with the database schema.
 */

export const CONTENT_STATUS = {
  DRAFT: 'draft',
  IN_REVIEW: 'in_review',
  PUBLISHED: 'published',
  ARCHIVED: 'archived',
}

export const APP_ROLE = {
  SUPER_ADMIN: 'super_admin',
  MEMBER: 'member',
}

export const BRAND_THEME = {
  CORSAIR: 'corsair',
  BLUETTI: 'bluetti',
  HIKSEMI: 'hiksemi',
  IDCOOLING: 'idcooling',
}

export const MEMBER_AFFILIATION = {
  TEAM_S: 'team_s',
  PRINCIPAL: 'principal',
}

export const BRAND_FALLBACK_HERO = {
  corsair: '/images/brands/corsair-hero.webp',
  bluetti: '/images/brands/bluetti-hero.png',
  hiksemi: '/images/brands/hiksemi-hero.png',
  idcooling: '/images/brands/idcooling-hero.jpg',
}

export const PROJECT_TYPE = {
  INITIATIVE: 'initiative',
  CAMPAIGN: 'campaign',
  DIGITAL_TOOL: 'digital_tool',
  PROJECT: 'project',
}

export const PROJECT_PROGRESS = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in_progress',
  ONGOING: 'ongoing',
  COMPLETED: 'completed',
}

export const VISION_PILLAR = {
  MARKET_EXPANSION: 'market_expansion',
  CUSTOMER_EXPERIENCE: 'customer_experience',
  DIGITAL_TRANSFORMATION: 'digital_transformation',
  BRAND_COMMUNITY: 'brand_community',
}

export const VISION_PILLAR_LABELS = {
  market_expansion: 'Market Expansion',
  customer_experience: 'Customer Experience',
  digital_transformation: 'Digital Transformation',
  brand_community: 'Brand Awareness & Community',
}

export const VISION_PROGRESS = {
  PROPOSED: 'proposed',
  PLANNED: 'planned',
  IN_PROGRESS: 'in_progress',
  ACHIEVED: 'achieved',
  ON_HOLD: 'on_hold',
}

export const SUBMISSION_TYPE = {
  PROFILE_UPDATE: 'profile_update',
  PHOTO: 'photo',
  ACHIEVEMENT: 'achievement',
  PROJECT_CONTRIBUTION: 'project_contribution',
}

export const REVIEW_STATUS = {
  PENDING: 'pending',
  CHANGES_REQUESTED: 'changes_requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

export const APPROVAL_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
}
