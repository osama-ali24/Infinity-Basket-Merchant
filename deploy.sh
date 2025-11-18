echo "Switching to branch develop"
git checkout staging
echo "Building App....."
ng build
echo "Deploying files to server"
scp -r build/* infinityb@115.167.75.117:/home/infinityb/115.167.75.117/infinity_merchant_clone
echo "Done"