using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class AgeRatingTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(12)]
    [InlineData(18)]
    public void Create_ValidAge_ReturnsAgeRating(int validAge)
    {
        // Act
        var ageRating = AgeRating.Create(validAge);

        // Assert
        Assert.NotNull(ageRating);
        Assert.Equal(validAge, ageRating.Value);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-10)]
    [InlineData(-99)]
    public void Create_NegativeAge_ThrowsArgumentException(int invalidAge)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => AgeRating.Create(invalidAge));
    }
    [Fact]
    public void Equals_SameValues_ReturnsTrue()
    {
        // Act
        var age1 = AgeRating.Create(12);
        var age2 = AgeRating.Create(12);

        // Assert 
        Assert.Equal(age1, age2);
        Assert.True(age1 == age2);
    }

    [Fact]
    public void GetHashCode_SameValues_ReturnsSameHashCode()
    {
        // Act
        var age1 = AgeRating.Create(18);
        var age2 = AgeRating.Create(18);

        // Assert 
        Assert.Equal(age1.GetHashCode(), age2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var age = AgeRating.Create(12);

        // Assert 
        Assert.Contains("12", age.ToString());
    }
    
    [Fact]
    public void AgeRating_RecordMethods_AreCovered()
    {
        // Arrange
        var age1 = AgeRating.Create(12);
        var age2 = AgeRating.Create(12);

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(age1, age2);
        Assert.True(age1 == age2);
        Assert.False(age1 != age2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(age1.GetHashCode(), age2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(age1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var ageCopy = age1 with { }; 
        Assert.NotNull(ageCopy);
        Assert.NotSame(age1, ageCopy); 
    }
}