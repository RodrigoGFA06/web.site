from django import forms
from app.models import Post

class PostForm (forms.ModelForm):

    class Meta:

        model = Post
        fields = ["content","image"]

        widgets = {

            "content" : forms.Textarea(

                attrs={

                    "placeholder" : "Digite sua legenda aqui",
                    "rows" : 5
                }
            )
        }