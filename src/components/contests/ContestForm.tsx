'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '../ui/Button';
import Card from '../ui/Card';
import StepProgress from '../ui/StepProgress';
import { useToast } from '@/hooks/useToast';
import LocationPickerMapWrapper from '../map/LocationPickerMapWrapper';
import RestaurantSearch from '../restaurants/RestaurantSearch';
import GoogleMapsLinkInput from '../restaurants/GoogleMapsLinkInput';
import { createChallenge } from '@/app/actions/challenges';
import { 
  challengeFormSchema, 
  step1Schema, 
  step2Schema, 
  step3Schema, 
  step4Schema,
  type ChallengeFormData 
} from '@/lib/validations/challenge';
import type { RestaurantSearchResult } from '@/lib/restaurant-search';
import ImageUpload from '../ui/ImageUpload';
import { useLanguage } from '@/contexts/LanguageContext';

const STEPS = [
    {
        title: 'Basic Info',
        description: 'Tell us about your contest'
    },
    {
        title: 'Challenge Details',
        description: 'Set the rules and difficulty'
    },
    {
        title: 'Location',
        description: 'Where can people find it?'
    },
    {
        title: 'Final Details',
        description: 'Add finishing touches'
    }
];

export default function ContestForm() {
    const router = useRouter();
    const { t } = useLanguage();
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantSearchResult | null>(null);
    const { success, error, loading, dismiss } = useToast();

    const form = useForm<ChallengeFormData>({
        mode: 'onChange',
        defaultValues: {
            title: '',
            description: '',
            difficulty: 'Intermediate',
            category: '',
            location: '',
            restaurant: '',
            timeLimit: '',
            rules: '',
            prize: '',
            prizeImages: [] as string[],
            imageUrls: [] as string[],
            tags: '',
            website: '',
        },
    });

    const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch, trigger } = form;

    const watchedValues = watch();

    const validateCurrentStep = async (): Promise<boolean> => {
        let schema;
        switch (currentStep) {
            case 1:
                schema = step1Schema;
                break;
            case 2:
                schema = step2Schema;
                break;
            case 3:
                schema = step3Schema;
                // Critical: Validate that coordinates were found
                if (!watchedValues.coordinates?.lat || !watchedValues.coordinates?.lng) {
                    error('📍 Please wait for the location to be found on the map before proceeding!');
                    return false;
                }
                break;
            case 4:
                schema = step4Schema;
                break;
            default:
                return true;
        }

        const isValid = await trigger();
        return isValid;
    };

    const nextStep = async () => {
        const isValid = await validateCurrentStep();
        if (isValid) {
            setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
            success(`Step ${currentStep} completed! Moving to step ${Math.min(currentStep + 1, STEPS.length)}`);
        } else {
            error('Please fill in all required fields before proceeding');
        }
    };

    const prevStep = () => {
        const newStep = Math.max(currentStep - 1, 1);
        setCurrentStep(newStep);
        if (newStep < currentStep) {
            success(`Going back to step ${newStep}`);
        }
    };

    const onSubmit = async (data: ChallengeFormData) => {
        // Validate coordinates are present
        if (!data.coordinates?.lat || !data.coordinates?.lng) {
            error('⚠️ Location coordinates not found! Please ensure city and country are valid.');
            return;
        }

        const loadingToastId = loading(t('common.submittingChallenge'));

        try {
            // Parse city and country from location
            const locationParts = data.location.split(',').map(s => s.trim());
            const city = locationParts[0];
            const country = locationParts.slice(1).join(', ');

            if (!city || !country) {
                throw new Error('Invalid location format. Please use: City, Country');
            }

            // Parse tags from comma-separated string
            const tagsArray = data.tags
                ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
                : [];

            // Parse rules from textarea (split by newlines)
            const rulesArray = data.rules
                ? data.rules.split('\n').map(rule => rule.trim()).filter(rule => rule)
                : [];

            // Call the server action
            const result = await createChallenge({
                title: data.title,
                restaurant: data.restaurant,
                description: data.description,
                city,
                country,
                latitude: data.coordinates.lat,
                longitude: data.coordinates.lng,
                difficulty: data.difficulty,
                category: data.category as "Quantity" | "Spicy" | "Speed" | "Unique" | "Team" | "Sweet",
                timeLimit: data.timeLimit || undefined,
                prize: data.prize || 'Recognition',
                prizeImages: data.prizeImages || [],
                image: data.imageUrls?.[0] || 'https://via.placeholder.com/800x600?text=Food+Challenge',
                images: data.imageUrls || [],
                tags: tagsArray,
                rules: rulesArray,
                website: data.website,
            });

            dismiss(loadingToastId);

            if (!result.success) {
                throw new Error(result.error || 'Failed to create challenge');
            }

            // Reset form on success
            form.reset();

            setCurrentStep(1);

            success('🎉 Challenge submitted successfully! It will be reviewed by our team.');
            
            // Redirect to contests page after a short delay
            setTimeout(() => {
                router.push('/contests');
            }, 2000);

        } catch (err) {
            console.error('Error submitting challenge:', err);
            dismiss(loadingToastId);
            
            // Show specific error messages based on error type
            let errorMessage = 'Failed to submit challenge. Please try again.';
            
            if (err instanceof Error) {
                if (err.message.includes('too large') || err.message.includes('Body exceeded')) {
                    errorMessage = 'Image files are too large. Please reduce image sizes or upload fewer images.';
                } else if (err.message.includes('duplicate')) {
                    errorMessage = 'A challenge with this title already exists. Please choose a different title.';
                } else if (err.message.includes('permission')) {
                    errorMessage = 'You do not have permission to create challenges.';
                } else {
                    errorMessage = err.message;
                }
            }
            
            error(errorMessage);
        }
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-4">


                        <div className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                                    Contest Title *
                                </label>
                                <input
                                    type="text"
                                    id="title"
                                    {...register('title')}
                                    className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                        }`}
                                    placeholder="e.g., The Ultimate Spicy Ramen Challenge"
                                />
                                {errors.title && <p className="mt-2 text-sm text-red-600">{errors.title.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                                    Category *
                                </label>
                                <select
                                    id="category"
                                    {...register('category')}
                                    className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${errors.category ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                        }`}
                                >
                                    <option value="">Select a category</option>
                                    <option value="Spicy">🌶️ Spicy Food</option>
                                    <option value="Quantity">🍽️ Quantity Challenge</option>
                                    <option value="Speed">⚡ Speed Eating</option>
                                    <option value="Unique">🤢 Unusual Ingredients</option>
                                    <option value="Sweet">🍰 Dessert Challenge</option>
                                    <option value="Team">👥 Team Challenge</option>
                                </select>
                                {errors.category && <p className="mt-2 text-sm text-red-600">{errors.category.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    id="description"
                                    {...register('description')}
                                    rows={3}
                                    className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 resize-none ${errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                        }`}
                                    placeholder="Describe the challenge in detail. What makes it special? What should participants expect?"
                                />
                                {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description.message}</p>}
                            </div>
                        </div>
                    </div>
                );

            case 2:
                return (
                    <div className="space-y-6">

                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                                        Difficulty Level
                                    </label>
                                    <select
                                        id="difficulty"
                                        {...register('difficulty')}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                    >
                                        <option value="Beginner">🟢 Beginner</option>
                                        <option value="Intermediate">🟡 Intermediate</option>
                                        <option value="Advanced">🟠 Advanced</option>
                                        <option value="Expert">🔴 Expert</option>
                                        <option value="Legendary">💀 Legendary</option>
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="timeLimit" className="block text-sm font-medium text-gray-700 mb-2">
                                        Time Limit *
                                    </label>
                                    <input
                                        type="text"
                                        id="timeLimit"
                                        {...register('timeLimit')}
                                        className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${errors.timeLimit ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                            }`}
                                        placeholder="e.g., 30 minutes, 1 hour, No time limit"
                                    />
                                    {errors.timeLimit && <p className="mt-2 text-sm text-red-600">{errors.timeLimit.message}</p>}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="rules" className="block text-sm font-medium text-gray-700 mb-2">
                                    Rules & Requirements *
                                </label>
                                <textarea
                                    id="rules"
                                    {...register('rules')}
                                    rows={4}
                                    className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 resize-none ${errors.rules ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                        }`}
                                    placeholder="List the specific rules, requirements, and conditions for completing this challenge"
                                />
                                {errors.rules && <p className="mt-2 text-sm text-red-600">{errors.rules.message}</p>}
                            </div>
                        </div>
                    </div>
                );

            case 3:
                // Parse city and country from location field
                const locationParts = watchedValues.location?.split(',').map((s: string) => s.trim()) || [];
                const city = locationParts[0] || '';
                const country = locationParts.slice(1).join(', ') || '';

                return (
                    <div className="space-y-6">
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                                        City, Country *
                                    </label>
                                    <input
                                        type="text"
                                        id="location"
                                        {...register('location')}
                                        className={`w-full px-4 py-3 border rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 ${errors.location ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-orange-300'
                                            }`}
                                        placeholder="e.g., Tokyo, Japan"
                                    />
                                    {errors.location && <p className="mt-2 text-sm text-red-600">{errors.location.message}</p>}
                                    <p className="mt-1 text-xs text-gray-500">Format: City, Country</p>
                                </div>

                                <div className="space-y-4">
                                    {/* Option 1: Search for Restaurant */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Option 1: Search for Restaurant
                                        </label>
                                        <RestaurantSearch
                                            onRestaurantSelect={(restaurant) => {
                                                setSelectedRestaurant(restaurant);
                                                setValue('restaurant', restaurant.name);
                                                setValue('coordinates', { 
                                                    lat: restaurant.latitude, 
                                                    lng: restaurant.longitude 
                                                });
                                            }}
                                            city={city}
                                            country={country}
                                            selectedRestaurant={selectedRestaurant}
                                        />
                                        {errors.restaurant && <p className="mt-2 text-sm text-red-600">{errors.restaurant.message}</p>}
                                    </div>

                                    {/* Divider */}
                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-gray-300" />
                                        </div>
                                        <div className="relative flex justify-center text-sm">
                                            <span className="px-2 bg-white text-gray-500">OR</span>
                                        </div>
                                    </div>

                                    {/* Option 2: Google Maps Link */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Option 2: Paste Google Maps Link
                                        </label>
                                        <GoogleMapsLinkInput
                                            onLocationSelect={(restaurant) => {
                                                console.log('📍 ContestForm: Received restaurant from GoogleMapsLinkInput:', {
                                                    name: restaurant.name,
                                                    latitude: restaurant.latitude,
                                                    longitude: restaurant.longitude
                                                });
                                                setSelectedRestaurant(restaurant);
                                                setValue('restaurant', restaurant.name);
                                                setValue('coordinates', {
                                                    lat: restaurant.latitude,
                                                    lng: restaurant.longitude
                                                });
                                                console.log('✅ ContestForm: Set coordinates to:', {
                                                    lat: restaurant.latitude,
                                                    lng: restaurant.longitude
                                                });
                                            }}
                                            selectedRestaurant={selectedRestaurant}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Live Location Preview Map */}
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    📍 Location Preview
                                </label>
                                <LocationPickerMapWrapper
                                    city={city}
                                    country={country}
                                    restaurant={selectedRestaurant?.name || watchedValues.restaurant}
                                    coordinates={selectedRestaurant ? { 
                                        lat: selectedRestaurant.latitude, 
                                        lng: selectedRestaurant.longitude 
                                    } : undefined}
                                    onLocationFound={(lat, lng) => {
                                        setValue('coordinates', { lat, lng });
                                    }}
                                />
                                <p className="mt-2 text-xs text-gray-500">
                                    💡 {selectedRestaurant 
                                        ? 'Exact restaurant location from search' 
                                        : 'The map will automatically show your location as you type'}
                                </p>
                            </div>
                        </div>
                    </div>
                );

            case 4:
                return (
                    <div className="space-y-6">
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="prize" className="block text-sm font-medium text-gray-700 mb-2">
                                        Prize/Reward
                                    </label>
                                    <input
                                        type="text"
                                        id="prize"
                                        {...register('prize')}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                        placeholder="e.g., Free meal, T-shirt, Certificate"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Prize Images (max 3)
                                    </label>
                                    <ImageUpload
                                        onImagesChange={(urls) => setValue('prizeImages', urls)}
                                        maxImages={3}
                                        className="w-full"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Upload images of the prize to make it more appealing. Max 2MB per image.
                                    </p>
                                </div>

                                <div>
                                    <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
                                        Website URL
                                    </label>
                                    <input
                                        type="url"
                                        id="website"
                                        {...register('website')}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                        placeholder="https://restaurant-website.com"
                                    />
                                    <p className="mt-1 text-xs text-gray-500">Optional: Restaurant or challenge website</p>
                                </div>
                            </div>

                            <div>
                                <ImageUpload
                                    onImagesChange={(urls) => setValue('imageUrls', urls)}
                                    maxImages={5}
                                    existingImages={watchedValues.imageUrls || []}
                                />
                            </div>

                            <div>
                                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                                    Tags
                                </label>
                                <input
                                    type="text"
                                    id="tags"
                                    {...register('tags')}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-white hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                    placeholder="e.g., spicy, ramen, japan, challenge (comma separated)"
                                />
                                <p className="mt-2 text-sm text-gray-500">Separate tags with commas to help others find your contest</p>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <StepProgress
                currentStep={currentStep}
                totalSteps={STEPS.length}
                steps={STEPS}
            />

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-orange-100 overflow-hidden transition-all duration-300 hover:shadow-3xl">
                <div className="p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            {STEPS[currentStep - 1].title}
                        </h2>
                        <p className="text-gray-600">
                            {STEPS[currentStep - 1].description}
                        </p>
                    </div>
                    {renderStepContent()}
                </div>

                {/* Navigation */}
                <div className="bg-gradient-to-r from-orange-50 to-yellow-50 px-8 py-5 border-t border-orange-100">
                    <div className="flex justify-between">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={prevStep}
                            disabled={currentStep === 1}
                            className="flex items-center space-x-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            <span>Previous</span>
                        </Button>

                        <div className="flex space-x-3">
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => window.history.back()}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>

                            {currentStep === STEPS.length ? (
                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={handleSubmit(onSubmit)}
                                    disabled={isSubmitting}
                                    className="min-w-[140px]"
                                >
                                    {isSubmitting ? t('common.submittingAttempt') : 'Submit Contest'}
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={nextStep}
                                    className="flex items-center space-x-2"
                                >
                                    <span>Next</span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
