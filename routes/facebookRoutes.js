const express = require('express');
const router = express.Router();
const facebookController = require('../controllers/facebookController');

router.get('/pages', facebookController.getPages);
router.post('/pages/:pageId/post', facebookController.postToPage);
router.get('/pages/:pageId/posts', facebookController.getPagePosts);
router.get('/pages/:pageId/insights', facebookController.getPageInsights);
router.get('/posts/:postId/insights', facebookController.getPostInsights);
router.post('/pages/:pageId/story', facebookController.postStory);
router.post('/pages/:pageId/scheduled_post', facebookController.schedulePost);
router.get('/pages/:pageId/scheduled_posts', facebookController.getScheduledPosts);
router.put('/posts/:postId', facebookController.updatePost);
router.delete('/posts/:postId', facebookController.deletePost);

module.exports = router;
