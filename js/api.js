/**
 * API Service wrapper for Hotel Search API
 */
class HotelAPI {
    constructor() {
        this.baseUrl = 'https://demohotelsapi.pythonanywhere.com/hotels/';
    }

    /**
     * Build URL with query parameters
     * @param {Object} params 
     * @returns {string}
     */
    buildUrl(params = {}) {
        const url = new URL(this.baseUrl);
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
                url.searchParams.append(key, params[key]);
            }
        });
        return url.toString();
    }

    /**
     * Fetch list of hotels based on filters
     * @param {Object} params 
     * @returns {Promise<Object>}
     */
    async getHotels(params = {}) {
        try {
            const url = this.buildUrl(params);
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`API returned status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error("Error fetching hotels:", error);
            throw error;
        }
    }

    /**
     * Fetch a single hotel by ID
     * @param {number} id 
     * @returns {Promise<Object>}
     */
    async getHotelById(id) {
        try {
            const url = `${this.baseUrl}${id}/`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`API returned status: ${response.status}`);
            }
            
            const data = await response.json();
            return data;
        } catch (error) {
            console.error(`Error fetching hotel ${id}:`, error);
            throw error;
        }
    }
}

// Export a singleton instance
const api = new HotelAPI();
