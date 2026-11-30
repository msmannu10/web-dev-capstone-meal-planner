const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    recipe: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Recipe',
      required: [true, 'Comment must belong to a recipe'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Comment must belong to a user'],
    },
    userName: {
      type: String,
      required: true,
    },
    userAvatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating between 1 and 5'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Please provide your review comment'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate comment by the same user on the same recipe
commentSchema.index({ recipe: 1, user: 1 }, { unique: true });

// Static method to calculate average rating using Mongoose Aggregation Pipeline
commentSchema.statics.calculateAverageRating = async function (recipeId) {
  try {
    const stats = await this.aggregate([
      {
        $match: { recipe: new mongoose.Types.ObjectId(recipeId) },
      },
      {
        $group: {
          _id: '$recipe',
          averageRating: { $avg: '$rating' },
          ratingsCount: { $sum: 1 },
        },
      },
    ]);

    const Recipe = mongoose.model('Recipe');

    if (stats.length > 0) {
      await Recipe.findByIdAndUpdate(recipeId, {
        averageRating: parseFloat(stats[0].averageRating.toFixed(1)),
        ratingsCount: stats[0].ratingsCount,
      });
    } else {
      await Recipe.findByIdAndUpdate(recipeId, {
        averageRating: 0,
        ratingsCount: 0,
      });
    }
  } catch (error) {
    console.error('Error in calculateAverageRating aggregation:', error);
  }
};

// Call calculateAverageRating after save
commentSchema.post('save', async function () {
  await this.constructor.calculateAverageRating(this.recipe);
});

// Call calculateAverageRating after delete
commentSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    await doc.constructor.calculateAverageRating(doc.recipe);
  }
});

module.exports = mongoose.model('Comment', commentSchema);
