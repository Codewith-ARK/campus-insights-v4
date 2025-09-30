import data from './placeholder-images.json';

// A helper function to find an image by its ID
export const getPlaceholderImage = (id) => {
    return data.placeholderImages.find(img => img.id === id);
}

export const PlaceholderImages = data.placeholderImages;
