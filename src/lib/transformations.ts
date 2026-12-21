// The gym's 58 member transformation photos (public/images/transformations), shared by the
// transformations wall and the photo collages on other pages.
export const TRANSFORMATION_PHOTOS = Array.from({ length: 58 }, (_, i) => {
  const n = String(i + 1).padStart(2, "0");
  return `/images/transformations/transformation-${n}.jpg`;
});
