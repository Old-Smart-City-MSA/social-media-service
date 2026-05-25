const express = require('express');
const router = express.Router();
const instagramController = require('../controllers/instagramController');

router.get('/:pageId/posts', instagramController.getInstagramPosts);
router.get('/:accountId/insights', instagramController.getInstagramInsights);
router.post('/post_insta_reel', instagramController.postReel);
router.post('/post_insta_post', instagramController.postInstagramPost);
router.post('/post_insta_story', instagramController.postStory);
router.get('/me', instagramController.getMe);
router.get('/:userId/media', instagramController.getUserMedia);
router.get('I/:userId/insights', instagramController.getUserInsights);
router.post('/:userId/post', instagramController.postToUser);

module.exports = router;
