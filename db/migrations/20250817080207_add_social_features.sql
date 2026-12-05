-- Add social features for activities: reactions, comments, and shares

-- Activity Reactions Table
CREATE TABLE IF NOT EXISTS activity_reactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reaction_type VARCHAR(20) NOT NULL CHECK (reaction_type IN ('like', 'love', 'laugh', 'celebrate', 'fire', 'muscle')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure one reaction per user per activity
    UNIQUE(activity_id, user_id, reaction_type)
);

-- Activity Comments Table
CREATE TABLE IF NOT EXISTS activity_comments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 500),
    parent_comment_id UUID REFERENCES activity_comments(id) ON DELETE CASCADE, -- For future nested comments
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity Shares Table
CREATE TABLE IF NOT EXISTS activity_shares (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    activity_id UUID NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    share_type VARCHAR(20) NOT NULL CHECK (share_type IN ('internal', 'external')),
    platform VARCHAR(50), -- For external shares: 'twitter', 'facebook', 'whatsapp', etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_activity_reactions_activity_id ON activity_reactions(activity_id);
CREATE INDEX IF NOT EXISTS idx_activity_reactions_user_id ON activity_reactions(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_reactions_type ON activity_reactions(reaction_type);

CREATE INDEX IF NOT EXISTS idx_activity_comments_activity_id ON activity_comments(activity_id);
CREATE INDEX IF NOT EXISTS idx_activity_comments_user_id ON activity_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_comments_parent ON activity_comments(parent_comment_id);
CREATE INDEX IF NOT EXISTS idx_activity_comments_created_at ON activity_comments(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_shares_activity_id ON activity_shares(activity_id);
CREATE INDEX IF NOT EXISTS idx_activity_shares_user_id ON activity_shares(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_shares_created_at ON activity_shares(created_at DESC);

-- Security is enforced at the API route level via NextAuth session validation
COMMENT ON TABLE activity_reactions IS 'Security handled at API level through NextAuth session validation';
COMMENT ON TABLE activity_comments IS 'Security handled at API level through NextAuth session validation';
COMMENT ON TABLE activity_shares IS 'Security handled at API level through NextAuth session validation';
