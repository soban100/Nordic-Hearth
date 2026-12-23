// Static site content: locations, stats, features, reviews, catering and images.

export const siteData = {
  images: {
    hero: 'https://images.pexels.com/photos/8351667/pexels-photo-8351667.jpeg?auto=compress&cs=tinysrgb&w=1600',
    heroAlt: 'Warm wooden restaurant interior with a stone fireplace',
    dining: 'https://images.pexels.com/photos/31970869/pexels-photo-31970869.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    diningAlt: 'Elegant dining area with a cozy fireplace',
    kitchen: 'https://images.pexels.com/photos/4253300/pexels-photo-4253300.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    kitchenAlt: 'Two chefs cooking in a contemporary open kitchen',
    catering: 'https://images.pexels.com/photos/34307855/pexels-photo-34307855.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    cateringAlt: 'Buffet setting with smoked salmon, fruit and cheese platters',
  },

  stats: [
    { value: '15+', key: 'years' },
    { value: '40+', key: 'dishes' },
    { value: '50K+', key: 'guests' },
  ],

  features: [
    { icon: 'flame', key: 'craft' },
    { icon: 'leaf', key: 'local' },
    { icon: 'badge', key: 'quality' },
    { icon: 'smartphone', key: 'easy' },
  ],

  cateringOptions: [
    { key: 'corporate', img: 'https://images.pexels.com/photos/41063193/pexels-photo-41063193.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Buffet of gourmet appetizers on marble tables' },
    { key: 'private', img: 'https://images.pexels.com/photos/17237180/pexels-photo-17237180.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Chef serving gourmet plates at a private dinner' },
    { key: 'wedding', img: 'https://images.pexels.com/photos/27259158/pexels-photo-27259158.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', alt: 'Luxurious wedding buffet with gourmet dishes' },
  ],

  reviews: [
    { name: 'Aino K.', stars: 5, key: 'r1' },
    { name: 'Mikael L.', stars: 5, key: 'r2' },
    { name: 'Sofia R.', stars: 4, key: 'r3' },
  ],

  locations: [
    {
      city: 'Helsinki',
      address: 'Ravintolakatu 12, 00100 Helsinki',
      hours: 'Tue–Sun 12:00–22:00',
      hoursFi: 'ti–su 12–22',
    },
    {
      city: 'Espoo',
      address: 'Rantarinta 3, 02150 Espoo',
      hours: 'Wed–Sun 13:00–21:00',
      hoursFi: 'ke–su 13–21',
    },
    {
      city: 'Tampere',
      address: 'Koskikatu 7, 33100 Tampere',
      hours: 'Tue–Sat 12:00–22:00',
      hoursFi: 'ti–la 12–22',
    },
  ],
};
