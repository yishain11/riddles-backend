import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseKey);

// =============================================
// PLAYER TABLE FUNCTIONS
// =============================================

/**
 * Get user by name
 * @param {string} name - The user's name
 * @returns {Object|null} User data or null if not found
 */
export async function getUserByName(name) {
    try {
        const { data, error } = await supabase
            .from('players')
            .select('*')
            .eq('name', name)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // No rows returned
                return null;
            }
            throw error;
        }

        return data;
    } catch (error) {
        console.error('Error getting user by name:', error);
        throw error;
    }
}

/**
 * Insert new user
 * @param {string} name - User's name
 * @param {string} type - User type ('admin' or 'user')
 * @param {number|null} bestTime - Best time (optional)
 * @returns {Object} Created user data
 */
export async function insertUser(name, type = 'user', bestTime = null) {
    try {
        // Validate user type
        if (!['admin', 'user'].includes(type)) {
            throw new Error('Invalid user type. Must be either "admin" or "user"');
        }

        const { data, error } = await supabase
            .from('players')
            .insert({
                name: name,
                type: type,
                best_time: bestTime
            })
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                // Unique constraint violation
                throw new Error(`User with name "${name}" already exists`);
            }
            throw error;
        }

        return data;
    } catch (error) {
        console.error('Error inserting user:', error);
        throw error;
    }
}

/**
 * Delete user by name
 * @param {string} name - User's name
 * @returns {boolean} True if deleted successfully
 */
export async function deleteUser(name) {
    try {
        // First get the user to get their ID
        const user = await getUserByName(name);
        if (!user) {
            throw new Error(`User with name "${name}" not found`);
        }

        // Delete related records in player_riddles first
        const { error: riddlesError } = await supabase
            .from('player_riddles')
            .delete()
            .eq('player_id', user.id);

        if (riddlesError) {
            throw riddlesError;
        }

        // Delete the user
        const { error } = await supabase
            .from('players')
            .delete()
            .eq('name', name);

        if (error) {
            throw error;
        }

        return true;
    } catch (error) {
        console.error('Error deleting user:', error);
        throw error;
    }
}

/**
 * Update user's best time
 * @param {string} name - User's name
 * @param {number} newBestTime - New best time
 * @returns {Object} Updated user data
 */
export async function updateUserTime(name, newBestTime) {
    try {
        // Get current user data
        const currentUser = await getUserByName(name);
        if (!currentUser) {
            throw new Error(`User with name "${name}" not found`);
        }

        // Only update if new time is better (lower) or if no previous time exists
        if (currentUser.best_time === null || newBestTime < currentUser.best_time) {
            const { data, error } = await supabase
                .from('players')
                .update({ best_time: newBestTime })
                .eq('name', name)
                .select()
                .single();

            if (error) {
                throw error;
            }

            return data;
        }

        // Return current user data if no update was needed
        return currentUser;
    } catch (error) {
        console.error('Error updating user time:', error);
        throw error;
    }
}

// =============================================
// PLAYER_RIDDLES TABLE FUNCTIONS
// =============================================

/**
 * Insert riddle_id and player_id to player_riddles table
 * @param {number} riddleId - The riddle ID
 * @param {number} playerId - The player ID
 * @returns {Object} Created player_riddle record
 */
export async function insertPlayerRiddle(riddleId, playerId) {
    try {
        const { data, error } = await supabase
            .from('player_riddles')
            .insert({
                riddle_id: riddleId,
                player_id: playerId
            })
            .select()
            .single();

        if (error) {
            if (error.code === '23505') {
                // Unique constraint violation - player already has this riddle
                throw new Error('Player is already associated with this riddle');
            }
            throw error;
        }

        return data;
    } catch (error) {
        console.error('Error inserting player riddle:', error);
        throw error;
    }
}

/**
 * Search player_riddles by riddle_id
 * @param {number} riddleId - The riddle ID
 * @returns {Array} Array of player_riddle records
 */
export async function searchByRiddleId(riddleId) {
    try {
        const { data, error } = await supabase
            .from('player_riddles')
            .select(`
                *,
                player:player_id (
                    id,
                    name,
                    type,
                    best_time
                )
            `)
            .eq('riddle_id', riddleId);

        if (error) {
            throw error;
        }

        return data || [];
    } catch (error) {
        console.error('Error searching by riddle ID:', error);
        throw error;
    }
}

/**
 * Search player_riddles by player_id
 * @param {number} playerId - The player ID
 * @returns {Array} Array of player_riddle records
 */
export async function searchByPlayerId(playerId) {
    try {
        const { data, error } = await supabase
            .from('player_riddles')
            .select('*')
            .eq('player_id', playerId);

        if (error) {
            throw error;
        }

        return data || [];
    } catch (error) {
        console.error('Error searching by player ID:', error);
        throw error;
    }
}

/**
 * Get user riddles: search by name in player table, join to get all riddle IDs
 * @param {string} playerName - The player's name
 * @returns {Array} Array of riddle IDs associated with the player
 */
export async function getUserRiddles(playerName) {
    try {
        // First get the player by name
        const player = await getUserByName(playerName);
        if (!player) {
            throw new Error(`Player with name "${playerName}" not found`);
        }

        // Get all riddles for this player
        const { data, error } = await supabase
            .from('player_riddles')
            .select('riddle_id')
            .eq('player_id', player.id);

        if (error) {
            throw error;
        }

        // Return array of riddle IDs
        return (data || []).map(record => record.riddle_id);
    } catch (error) {
        console.error('Error getting user riddles:', error);
        throw error;
    }
}

/**
 * Get user riddles with detailed riddle information (if you have a riddles table)
 * @param {string} playerName - The player's name
 * @returns {Array} Array of riddle records associated with the player
 */
export async function getUserRiddlesDetailed(playerName) {
    try {
        // First get the player by name
        const player = await getUserByName(playerName);
        if (!player) {
            throw new Error(`Player with name "${playerName}" not found`);
        }

        // Get all riddles for this player with riddle details
        // Note: This assumes you have a 'riddles' table with riddle details
        const { data, error } = await supabase
            .from('player_riddles')
            .select(`
                riddle_id,
                riddles:riddle_id (*)
            `)
            .eq('player_id', player.id);

        if (error) {
            throw error;
        }

        return data || [];
    } catch (error) {
        console.error('Error getting detailed user riddles:', error);
        throw error;
    }
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

/**
 * Get all players
 * @returns {Array} Array of all players
 */
export async function getAllPlayers() {
    try {
        const { data, error } = await supabase
            .from('players')
            .select('*')
            .order('name');

        if (error) {
            throw error;
        }

        return data || [];
    } catch (error) {
        console.error('Error getting all players:', error);
        throw error;
    }
}

/**
 * Get player with their riddles count
 * @param {string} playerName - The player's name
 * @returns {Object} Player data with riddle count
 */
export async function getPlayerWithRiddleCount(playerName) {
    try {
        const player = await getUserByName(playerName);
        if (!player) {
            return null;
        }

        const riddles = await getUserRiddles(playerName);

        return {
            ...player,
            riddle_count: riddles.length
        };
    } catch (error) {
        console.error('Error getting player with riddle count:', error);
        throw error;
    }
}