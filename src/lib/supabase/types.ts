export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string
          slug: string
          name: string
          category: string
          description: string | null
          price: number | null
          currency: string | null
          image_url: string | null
          specifications: Json | null
          technical_data: Json | null
          durability_information: string | null
          repairability_information: string | null
          second_life_information: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          slug: string
          name: string
          category: string
          description?: string | null
          price?: number | null
          currency?: string | null
          image_url?: string | null
          specifications?: Json | null
          technical_data?: Json | null
          durability_information?: string | null
          repairability_information?: string | null
          second_life_information?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          category?: string
          description?: string | null
          price?: number | null
          currency?: string | null
          image_url?: string | null
          specifications?: Json | null
          technical_data?: Json | null
          durability_information?: string | null
          repairability_information?: string | null
          second_life_information?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      product_variants: {
        Row: {
          id: string
          product_id: string
          size: string | null
          variant_data: Json | null
          stock_status: string | null
        }
        Insert: {
          id?: string
          product_id: string
          size?: string | null
          variant_data?: Json | null
          stock_status?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          size?: string | null
          variant_data?: Json | null
          stock_status?: string | null
        }
      }
      reviews: {
        Row: {
          id: string
          product_id: string
          author: string
          rating: number
          title: string | null
          content: string | null
          sporting_level: string | null
          usage_context: string | null
          durability_feedback: string | null
          technical_feedback: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          author: string
          rating: number
          title?: string | null
          content?: string | null
          sporting_level?: string | null
          usage_context?: string | null
          durability_feedback?: string | null
          technical_feedback?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          author?: string
          rating?: number
          title?: string | null
          content?: string | null
          sporting_level?: string | null
          usage_context?: string | null
          durability_feedback?: string | null
          technical_feedback?: string | null
          created_at?: string | null
        }
      }
      accessories: {
        Row: {
          id: string
          name: string
          category: string | null
          description: string | null
          price: number | null
          image_url: string | null
        }
        Insert: {
          id?: string
          name: string
          category?: string | null
          description?: string | null
          price?: number | null
          image_url?: string | null
        }
        Update: {
          id?: string
          name?: string
          category?: string | null
          description?: string | null
          price?: number | null
          image_url?: string | null
        }
      }
      product_accessories: {
        Row: {
          product_id: string
          accessory_id: string
          compatibility_score: number | null
          compatibility_reason: string | null
        }
        Insert: {
          product_id: string
          accessory_id: string
          compatibility_score?: number | null
          compatibility_reason?: string | null
        }
        Update: {
          product_id?: string
          accessory_id?: string
          compatibility_score?: number | null
          compatibility_reason?: string | null
        }
      }
      sporting_profiles: {
        Row: {
          id: string
          name: string
          description: string | null
          preferences: Json | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          preferences?: Json | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          preferences?: Json | null
        }
      }
      product_descriptions: {
        Row: {
          id: string
          product_id: string
          profile: string | null
          conditions: Json | null
          description: string
          key_points: Json | null
        }
        Insert: {
          id?: string
          product_id: string
          profile?: string | null
          conditions?: Json | null
          description: string
          key_points?: Json | null
        }
        Update: {
          id?: string
          product_id?: string
          profile?: string | null
          conditions?: Json | null
          description?: string
          key_points?: Json | null
        }
      }
      sustainability_information: {
        Row: {
          id: string
          product_id: string
          repairability_score: number | null
          spare_parts_information: string | null
          maintenance_advice: string | null
          second_life_information: string | null
        }
        Insert: {
          id?: string
          product_id: string
          repairability_score?: number | null
          spare_parts_information?: string | null
          maintenance_advice?: string | null
          second_life_information?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          repairability_score?: number | null
          spare_parts_information?: string | null
          maintenance_advice?: string | null
          second_life_information?: string | null
        }
      }
      user_preferences: {
        Row: {
          id: string
          user_id: string
          sporting_profile: string | null
          accessibility_settings: Json | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          sporting_profile?: string | null
          accessibility_settings?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          sporting_profile?: string | null
          accessibility_settings?: Json | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
  }
}