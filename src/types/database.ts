export type PostCategory = 'kejadian' | 'mukjizat' | 'mistis' | 'mimpi' | 'refleksi';
export type ProjectType = 'personal' | 'company';
export type ProjectStatus = 'on_progress' | 'completed';
export type IdeaStage = 'mentah' | 'butuh_masukan' | 'siap_eksekusi';
export type FeedbackType = 'kritik' | 'saran';
export type ProductCategory = 'jasa' | 'makanan' | 'minuman' | 'lainnya';
export type QuestType = 'butuh_jasa' | 'info_loker';
export type QuestStatus = 'open' | 'closed';

export interface Post {
  id: string;
  title: string;
  slug: string;
  category: PostCategory;
  excerpt: string | null;
  content: string;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  project_type: ProjectType;
  status: ProjectStatus;
  progress_percentage: number;
  client_or_company: string | null;
  is_confidential: boolean;
  latest_update: string | null;
  tech_stack: string[];
  repo_url: string | null;
  demo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Idea {
  id: string;
  title: string;
  problem_statement: string;
  proposed_solution: string;
  stage: IdeaStage;
  created_at: string;
}

export interface IdeaFeedback {
  id: string;
  idea_id: string;
  sender_name: string;
  feedback_type: FeedbackType;
  message: string;
  is_approved: boolean;
  created_at: string;
}



export interface FriendProduct {
  id: string;
  owner_name: string;
  product_name: string;
  category: ProductCategory;
  description: string;
  price: string | null;
  image_url: string | null;
  instagram_username: string | null;
  whatsapp_number: string | null;
  marketplace_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Quest {
  id: string;
  title: string;
  quest_type: QuestType;
  description: string;
  image_url: string | null;
  is_urgent: boolean;
  deadline: string | null;
  status: QuestStatus;
  contact_info: string | null;
  created_at: string;
}